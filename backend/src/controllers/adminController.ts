import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { z } from 'zod'
import { PLANO_MAX_USUARIOS, type AtivarPlanoResponse } from '../interfaces/convite.interface'

export async function listarOficinas(req: Request, res: Response) {
  const oficinas = await prisma.oficina.findMany({
    orderBy: { criadoEm: 'desc' },
    include: {
      _count: {
        select: { perfis: true, clientes: true, ordens: true },
      },
    },
  })
  return res.json(oficinas)
}

export async function getOficina(req: Request, res: Response) {
  const oficina = await prisma.oficina.findUnique({
    where: { id: req.params.id },
    include: {
      perfis: { select: { id: true, nome: true, papel: true, criadoEm: true } },
      _count: { select: { clientes: true, veiculos: true, ordens: true, pecas: true } },
    },
  })
  if (!oficina) return res.status(404).json({ error: 'Oficina não encontrada' })
  return res.json(oficina)
}

export async function criarOficina(req: Request, res: Response) {
  const schema = z.object({ nome: z.string().min(2), cnpj: z.string().optional(), telefone: z.string().optional(), endereco: z.string().optional() })
  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
  const oficina = await prisma.oficina.create({ data: parse.data })
  return res.status(201).json(oficina)
}

export async function atualizarOficina(req: Request, res: Response) {
  const schema = z.object({
    nome: z.string().min(2).optional(),
    cnpj: z.string().optional(),
    telefone: z.string().optional(),
    endereco: z.string().optional(),
    ativa: z.boolean().optional(),
  })
  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
  const oficina = await prisma.oficina.update({ where: { id: req.params.id }, data: parse.data })
  return res.json(oficina)
}

export async function listarUsuarios(req: Request, res: Response) {
  const { oficinaId } = req.query
  const where = oficinaId ? { oficinaId: String(oficinaId) } : {}
  const perfis = await prisma.perfil.findMany({
    where,
    orderBy: { criadoEm: 'desc' },
    include: { oficina: { select: { id: true, nome: true } } },
  })
  return res.json(perfis)
}

export async function atualizarUsuario(req: Request, res: Response) {
  const schema = z.object({
    papel: z.enum(['super_admin', 'admin', 'atendente']).optional(),
    oficinaId: z.string().uuid().nullable().optional(),
    nome: z.string().min(2).optional(),
  })
  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
  const perfil = await prisma.perfil.update({ where: { id: req.params.id }, data: parse.data })
  return res.json(perfil)
}

export async function excluirOficina(req: Request, res: Response) {
  const { id } = req.params
  const oficina = await prisma.oficina.findUnique({ where: { id } })
  if (!oficina) return res.status(404).json({ error: 'Oficina não encontrada' })

  await prisma.$transaction(async (tx) => {
    // Delete in dependency order
    const caixas = await tx.caixa.findMany({ where: { oficinaId: id }, select: { id: true } })
    await tx.movimentacaoCaixa.deleteMany({ where: { caixaId: { in: caixas.map(c => c.id) } } })
    await tx.caixa.deleteMany({ where: { oficinaId: id } })

    const ordens = await tx.ordemServico.findMany({ where: { oficinaId: id }, select: { id: true } })
    await tx.itemOS.deleteMany({ where: { ordemId: { in: ordens.map(o => o.id) } } })
    await tx.pagamento.deleteMany({ where: { ordemId: { in: ordens.map(o => o.id) } } })
    await tx.ordemServico.deleteMany({ where: { oficinaId: id } })

    await tx.veiculo.deleteMany({ where: { oficinaId: id } })
    await tx.cliente.deleteMany({ where: { oficinaId: id } })
    await tx.peca.deleteMany({ where: { oficinaId: id } })
    await tx.perfil.deleteMany({ where: { oficinaId: id } })
    await tx.oficina.delete({ where: { id } })
  })

  return res.status(204).send()
}

export async function ativarPlano(req: Request, res: Response) {
  const schema = z.object({
    plano: z.enum(['starter', 'profissional', 'empresarial']),
  })

  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })

  const { plano } = parse.data
  const { id } = req.params
  const maxUsuarios = PLANO_MAX_USUARIOS[plano]

  const oficina = await prisma.oficina.findUnique({
    where: { id },
    include: { perfis: { where: { papel: 'admin' }, select: { id: true } } },
  })
  if (!oficina) return res.status(404).json({ error: 'Oficina não encontrada' })

  const adminPerfilIds = oficina.perfis.map((p) => p.id)

  const oficinaAtualizada = await prisma.$transaction(async (tx) => {
    const updated = await tx.oficina.update({
      where: { id },
      data: { plano, maxUsuarios },
    })

    // Converter trial do admin da oficina, se existir
    if (adminPerfilIds.length > 0) {
      await tx.trial.updateMany({
        where: {
          perfilId: { in: adminPerfilIds },
          status: 'ativo',
        },
        data: { status: 'convertido' },
      })
    }

    return updated
  })

  const response: AtivarPlanoResponse = {
    id: oficinaAtualizada.id,
    nome: oficinaAtualizada.nome,
    plano: oficinaAtualizada.plano,
    maxUsuarios: oficinaAtualizada.maxUsuarios,
  }
  return res.json(response)
}

export async function statsGlobais(req: Request, res: Response) {
  const [totalOficinas, oficinasAtivas, totalUsuarios, totalOrdens, totalClientes] = await Promise.all([
    prisma.oficina.count(),
    prisma.oficina.count({ where: { ativa: true } }),
    prisma.perfil.count(),
    prisma.ordemServico.count(),
    prisma.cliente.count(),
  ])
  return res.json({ totalOficinas, oficinasAtivas, totalUsuarios, totalOrdens, totalClientes })
}
