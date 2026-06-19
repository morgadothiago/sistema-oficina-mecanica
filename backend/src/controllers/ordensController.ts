import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { tenantFilter } from '../lib/tenantFilter'
import { z } from 'zod'

const STATUS_FLUXO: Record<string, string[]> = {
  aberta: ['em_andamento', 'cancelada'],
  em_andamento: ['concluida', 'cancelada'],
  concluida: ['entregue'],
  entregue: [],
  cancelada: [],
}

function calcularTotal(itens: { quantidade: number; precoUnitario: number }[]) {
  return itens.reduce((acc, i) => acc + i.quantidade * i.precoUnitario, 0)
}

function formatarNumero(numero: number) {
  return `OS-${String(numero).padStart(4, '0')}`
}

export async function listarOrdens(req: Request, res: Response) {
  const { status, clienteId, veiculoId } = req.query
  const tenant = tenantFilter(req)
  const where: Record<string, unknown> = { ...tenant }
  if (status) where.status = String(status)
  if (veiculoId) where.veiculoId = String(veiculoId)
  if (clienteId) where.veiculo = { clienteId: String(clienteId) }
  const ordens = await prisma.ordemServico.findMany({
    where,
    orderBy: { criadoEm: 'desc' },
    include: { veiculo: { include: { cliente: true } }, itens: true, pagamento: true },
  })
  const result = ordens.map((os) => ({
    ...os,
    numeroFormatado: formatarNumero(os.numero),
    valorTotal: calcularTotal(os.itens),
  }))
  return res.json(result)
}

export async function getOrdem(req: Request, res: Response) {
  const os = await prisma.ordemServico.findFirst({
    where: { id: req.params.id, ...tenantFilter(req) },
    include: { veiculo: { include: { cliente: true } }, itens: { include: { peca: true } }, pagamento: true },
  })
  if (!os) return res.status(404).json({ error: 'OS não encontrada' })
  return res.json({ ...os, numeroFormatado: formatarNumero(os.numero), valorTotal: calcularTotal(os.itens) })
}

export async function criarOrdem(req: Request, res: Response) {
  const itemSchema = z.object({
    tipo: z.enum(['servico', 'peca']),
    descricao: z.string().min(1),
    quantidade: z.number().positive(),
    precoUnitario: z.number().positive(),
    pecaId: z.string().uuid().optional().or(z.literal('')).transform(v => v === '' ? undefined : v),
  })
  const checklistSchema = z.object({
    combustivel: z.string().optional(),
    riscos: z.boolean().optional(),
    amassados: z.boolean().optional(),
    vidros: z.boolean().optional(),
    pneus: z.boolean().optional(),
    estepe: z.boolean().optional(),
    objetosInterior: z.boolean().optional(),
    documentos: z.boolean().optional(),
    observacoesChecklist: z.string().optional(),
  }).optional()

  const criarSchema = z.object({
    veiculoId: z.string().uuid(),
    descricaoProblema: z.string().min(5),
    observacoes: z.string().optional(),
    kmEntrada: z.coerce.number().int().optional(),
    prazoEstimado: z.string().optional(),
    checklistEntrada: checklistSchema,
    itens: z.array(itemSchema).optional(),
  })
  const parse = criarSchema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })

  const data: Record<string, unknown> = { ...parse.data, ...tenantFilter(req) }
  if (data.prazoEstimado) data.prazoEstimado = new Date(data.prazoEstimado as string)
  delete data.itens
  if (data.checklistEntrada === undefined) delete data.checklistEntrada

  const itens = parse.data.itens ?? []

  for (const item of itens) {
    if (item.tipo === 'peca' && item.pecaId) {
      const peca = await prisma.peca.findFirst({ where: { id: item.pecaId, ...tenantFilter(req) } })
      if (!peca) return res.status(404).json({ error: `Peça não encontrada: ${item.pecaId}` })
      if (peca.quantidadeEstoque < item.quantidade) {
        return res.status(400).json({ error: `Estoque insuficiente para: ${peca.nome} (disponível: ${peca.quantidadeEstoque})` })
      }
    }
  }

  if (itens.some(i => i.tipo === 'peca' && !i.pecaId)) {
    return res.status(400).json({ error: 'Item do tipo peça deve ter uma peça selecionada' })
  }

  const os = await prisma.$transaction(async (tx) => {
    const ordem = await tx.ordemServico.create({
      data: data as Parameters<typeof prisma.ordemServico.create>[0]['data'],
    })

    if (itens.length > 0) {
      await tx.itemOS.createMany({
        data: itens.map(i => ({ ordemId: ordem.id, ...i })),
      })
    }

    for (const item of itens) {
      if (item.tipo === 'peca' && item.pecaId) {
        await tx.peca.update({
          where: { id: item.pecaId },
          data: { quantidadeEstoque: { decrement: item.quantidade } },
        })
      }
    }

    return tx.ordemServico.findUnique({
      where: { id: ordem.id },
      include: { veiculo: { include: { cliente: true } }, itens: true, pagamento: true },
    })
  }, { maxWait: 10000, timeout: 15000 })

  return res.status(201).json({ ...os, numeroFormatado: formatarNumero(os!.numero), valorTotal: calcularTotal(os!.itens) })
}

export async function atualizarOrdem(req: Request, res: Response) {
  const atualizarSchema = z.object({
    descricaoProblema: z.string().min(5).optional(),
    observacoes: z.string().optional(),
    kmEntrada: z.coerce.number().int().optional(),
    prazoEstimado: z.string().optional(),
  })
  const parse = atualizarSchema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
  const existing = await prisma.ordemServico.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!existing) return res.status(404).json({ error: 'OS não encontrada' })
  const data: Record<string, unknown> = { ...parse.data }
  if (data.prazoEstimado) data.prazoEstimado = new Date(data.prazoEstimado as string)
  const os = await prisma.ordemServico.update({ where: { id: req.params.id }, data })
  return res.json(os)
}

export async function atualizarStatus(req: Request, res: Response) {
  const { status } = req.body as { status: string }
  const os = await prisma.ordemServico.findFirst({ where: { id: req.params.id, ...tenantFilter(req) }, include: { pagamento: true } })
  if (!os) return res.status(404).json({ error: 'OS não encontrada' })
  const permitidos = STATUS_FLUXO[os.status] ?? []
  if (!permitidos.includes(status)) return res.status(400).json({ error: `Transição inválida: ${os.status} → ${status}` })
  if (status === 'cancelada' && os.pagamento?.status === 'pago') return res.status(400).json({ error: 'OS com pagamento pago não pode ser cancelada' })
  const data: Record<string, unknown> = { status }
  if (status === 'concluida') data.dataConclusao = new Date()
  const atualizada = await prisma.ordemServico.update({ where: { id: req.params.id }, data })
  return res.json(atualizada)
}

export async function adicionarItem(req: Request, res: Response) {
  const itemSchema = z.object({
    tipo: z.enum(['servico', 'peca']),
    descricao: z.string().min(1),
    quantidade: z.number().positive(),
    precoUnitario: z.number().positive(),
    pecaId: z.string().uuid().optional().or(z.literal('')).transform(v => v === '' ? undefined : v),
  })
  const parse = itemSchema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })

  const os = await prisma.ordemServico.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!os) return res.status(404).json({ error: 'OS não encontrada' })

  if (parse.data.tipo === 'peca' && parse.data.pecaId) {
    const peca = await prisma.peca.findFirst({ where: { id: parse.data.pecaId, ...tenantFilter(req) } })
    if (!peca) return res.status(404).json({ error: 'Peça não encontrada' })
    if (peca.quantidadeEstoque < parse.data.quantidade) return res.status(400).json({ error: 'Estoque insuficiente' })
    const [item] = await prisma.$transaction([
      prisma.itemOS.create({ data: { ordemId: req.params.id, ...parse.data } }),
      prisma.peca.update({ where: { id: parse.data.pecaId }, data: { quantidadeEstoque: { decrement: parse.data.quantidade } } }),
    ])
    return res.status(201).json(item)
  }

  const item = await prisma.itemOS.create({ data: { ordemId: req.params.id, ...parse.data } })
  return res.status(201).json(item)
}

export async function removerItem(req: Request, res: Response) {
  const item = await prisma.itemOS.findUnique({ where: { id: req.params.itemId } })
  if (!item) return res.status(404).json({ error: 'Item não encontrado' })

  const os = await prisma.ordemServico.findFirst({ where: { id: item.ordemId, ...tenantFilter(req) } })
  if (!os) return res.status(403).json({ error: 'Acesso negado' })

  if (item.tipo === 'peca' && item.pecaId) {
    await prisma.$transaction([
      prisma.itemOS.delete({ where: { id: req.params.itemId } }),
      prisma.peca.update({ where: { id: item.pecaId }, data: { quantidadeEstoque: { increment: item.quantidade } } }),
    ])
  } else {
    await prisma.itemOS.delete({ where: { id: req.params.itemId } })
  }
  return res.status(204).send()
}
