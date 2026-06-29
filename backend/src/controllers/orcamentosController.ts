import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { tenantFilter } from '../lib/tenantFilter'
import { z } from 'zod'

const STATUS_VALIDOS = ['rascunho', 'enviado', 'aprovado', 'recusado', 'expirado', 'convertido']

const STATUS_FLUXO: Record<string, string[]> = {
  rascunho: ['enviado', 'recusado'],
  enviado: ['aprovado', 'recusado', 'expirado'],
  aprovado: ['convertido'],
  recusado: [],
  expirado: [],
  convertido: [],
}

function calcularTotal(itens: { quantidade: number; precoUnitario: number }[]) {
  return itens.reduce((acc, i) => acc + i.quantidade * i.precoUnitario, 0)
}

function formatarNumero(numero: number) {
  return `ORC-${String(numero).padStart(4, '0')}`
}

export async function listarOrcamentos(req: Request, res: Response) {
  const { status, veiculoId } = req.query
  const tenant = tenantFilter(req)
  const where: Record<string, unknown> = { ...tenant }
  if (status) where.status = String(status)
  if (veiculoId) where.veiculoId = String(veiculoId)

  const orcamentos = await prisma.orcamento.findMany({
    where,
    orderBy: { criadoEm: 'desc' },
    include: { veiculo: { include: { cliente: true } }, itens: true },
  })

  return res.json(orcamentos.map(o => ({
    ...o,
    numeroFormatado: formatarNumero(o.numero),
    valorTotal: calcularTotal(o.itens),
  })))
}

export async function getOrcamento(req: Request, res: Response) {
  const orc = await prisma.orcamento.findFirst({
    where: { id: req.params.id, ...tenantFilter(req) },
    include: { veiculo: { include: { cliente: true } }, itens: true },
  })
  if (!orc) return res.status(404).json({ error: 'Orçamento não encontrado' })
  return res.json({ ...orc, numeroFormatado: formatarNumero(orc.numero), valorTotal: calcularTotal(orc.itens) })
}

export async function criarOrcamento(req: Request, res: Response) {
  const itemSchema = z.object({
    tipo: z.enum(['servico', 'peca']),
    descricao: z.string().min(1),
    quantidade: z.number().positive(),
    precoUnitario: z.number().positive(),
  })

  const schema = z.object({
    veiculoId: z.string().uuid(),
    descricao: z.string().min(5),
    observacoes: z.string().optional(),
    validoAte: z.string().optional(),
    itens: z.array(itemSchema).optional(),
  })

  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })

  const { itens, validoAte, ...dados } = parse.data

  const veiculo = await prisma.veiculo.findFirst({ where: { id: dados.veiculoId, ...tenantFilter(req) } })
  if (!veiculo) return res.status(404).json({ error: 'Veículo não encontrado' })

  const orc = await prisma.orcamento.create({
    data: {
      ...dados,
      oficinaId: (tenantFilter(req) as any).oficinaId,
      ...(validoAte ? { validoAte: new Date(validoAte) } : {}),
      itens: itens?.length ? { createMany: { data: itens } } : undefined,
    },
    include: { veiculo: { include: { cliente: true } }, itens: true },
  })

  return res.status(201).json({ ...orc, numeroFormatado: formatarNumero(orc.numero), valorTotal: calcularTotal(orc.itens) })
}

export async function atualizarOrcamento(req: Request, res: Response) {
  const schema = z.object({
    descricao: z.string().min(5).optional(),
    observacoes: z.string().optional(),
    validoAte: z.string().optional(),
  })

  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })

  const existing = await prisma.orcamento.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!existing) return res.status(404).json({ error: 'Orçamento não encontrado' })
  if (!['rascunho', 'enviado'].includes(existing.status)) {
    return res.status(400).json({ error: 'Orçamento não pode ser editado neste status' })
  }

  const { validoAte, ...dados } = parse.data
  const orc = await prisma.orcamento.update({
    where: { id: req.params.id },
    data: { ...dados, ...(validoAte ? { validoAte: new Date(validoAte) } : {}) },
  })
  return res.json(orc)
}

export async function atualizarStatus(req: Request, res: Response) {
  const { status } = req.body as { status: string }
  if (!STATUS_VALIDOS.includes(status)) return res.status(400).json({ error: 'Status inválido' })

  const orc = await prisma.orcamento.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!orc) return res.status(404).json({ error: 'Orçamento não encontrado' })

  const permitidos = STATUS_FLUXO[orc.status] ?? []
  if (!permitidos.includes(status)) {
    return res.status(400).json({ error: `Transição inválida: ${orc.status} → ${status}` })
  }

  const atualizado = await prisma.orcamento.update({ where: { id: req.params.id }, data: { status } })
  return res.json(atualizado)
}

export async function converterEmOS(req: Request, res: Response) {
  const orc = await prisma.orcamento.findFirst({
    where: { id: req.params.id, ...tenantFilter(req) },
    include: { itens: true },
  })
  if (!orc) return res.status(404).json({ error: 'Orçamento não encontrado' })
  if (orc.status !== 'aprovado') return res.status(400).json({ error: 'Apenas orçamentos aprovados podem ser convertidos' })

  const kmEntrada = req.body?.kmEntrada

  const os = await prisma.$transaction(async (tx) => {
    const ordem = await tx.ordemServico.create({
      data: {
        veiculoId: orc.veiculoId,
        oficinaId: orc.oficinaId,
        descricaoProblema: orc.descricao,
        observacoes: orc.observacoes ?? null,
        ...(kmEntrada ? { kmEntrada: Number(kmEntrada) } : {}),
        itens: orc.itens.length ? {
          createMany: {
            data: orc.itens.map(i => ({
              tipo: i.tipo,
              descricao: i.descricao,
              quantidade: i.quantidade,
              precoUnitario: i.precoUnitario,
            })),
          },
        } : undefined,
      },
      include: { veiculo: { include: { cliente: true } }, itens: true },
    })

    await tx.orcamento.update({ where: { id: orc.id }, data: { status: 'convertido' } })

    return ordem
  })

  const numero = os.numero
  return res.status(201).json({
    ...os,
    numeroFormatado: `OS-${String(numero).padStart(4, '0')}`,
    valorTotal: os.itens.reduce((acc, i) => acc + i.quantidade * i.precoUnitario, 0),
  })
}

export async function excluirOrcamento(req: Request, res: Response) {
  const orc = await prisma.orcamento.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!orc) return res.status(404).json({ error: 'Orçamento não encontrado' })
  if (orc.status === 'convertido') return res.status(400).json({ error: 'Orçamento convertido não pode ser excluído' })

  await prisma.orcamento.delete({ where: { id: req.params.id } })
  return res.status(204).send()
}
