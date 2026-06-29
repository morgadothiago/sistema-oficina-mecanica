import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { tenantFilter } from '../lib/tenantFilter'
import { z } from 'zod'

export async function resumo(req: Request, res: Response) {
  const { inicio, fim } = req.query
  const tenant = tenantFilter(req)
  const where: Record<string, unknown> = {}
  if (inicio || fim) {
    const criadoEm: Record<string, Date> = {}
    if (inicio) criadoEm.gte = new Date(String(inicio))
    if (fim) criadoEm.lte = new Date(String(fim))
    where.criadoEm = criadoEm
  }
  // Filter via ordem relation to scope by tenant
  where.ordem = { ...tenant }
  const pags = await prisma.pagamento.findMany({ where })
  const receitaTotal = pags.reduce((acc, p) => acc + p.valorTotal, 0)
  const receitaPaga = pags.reduce((acc, p) => acc + p.valorPago, 0)
  const receitaPendente = receitaTotal - receitaPaga
  return res.json({ receitaTotal, receitaPaga, receitaPendente, totalPagamentos: pags.length })
}

export async function listarPagamentos(req: Request, res: Response) {
  const tenant = tenantFilter(req)
  const pagamentos = await prisma.pagamento.findMany({
    where: { ordem: { ...tenant } },
    orderBy: { criadoEm: 'desc' },
    include: { ordem: { include: { veiculo: { include: { cliente: true } } } } },
  })
  return res.json(pagamentos)
}

export async function criarPagamento(req: Request, res: Response) {
  const criarSchema = z.object({
    ordemId: z.string().uuid(),
    valorTotal: z.number().positive(),
    valorPago: z.number().min(0).default(0),
    formaPagamento: z.enum(['dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'outro']).optional(),
    observacoes: z.string().optional(),
  })
  const parse = criarSchema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })

  const os = await prisma.ordemServico.findFirst({ where: { id: parse.data.ordemId, ...tenantFilter(req) } })
  if (!os) return res.status(404).json({ error: 'OS não encontrada' })

  const status = parse.data.valorPago >= parse.data.valorTotal ? 'pago' : parse.data.valorPago > 0 ? 'parcial' : 'pendente'
  const pagamento = await prisma.pagamento.create({
    data: { ...parse.data, status, dataPagamento: status === 'pago' ? new Date() : undefined },
  })
  return res.status(201).json(pagamento)
}

export async function atualizarPagamento(req: Request, res: Response) {
  const atualizarSchema = z.object({
    valorPago: z.number().min(0),
    formaPagamento: z.enum(['dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'outro']).optional(),
    observacoes: z.string().optional(),
  })
  const parse = atualizarSchema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })

  const atual = await prisma.pagamento.findUnique({
    where: { id: req.params.id },
    include: { ordem: { select: { oficinaId: true } } },
  })
  if (!atual) return res.status(404).json({ error: 'Pagamento não encontrado' })
  if (atual.ordem.oficinaId !== req.oficinaId) return res.status(403).json({ error: 'Acesso negado' })

  const status = parse.data.valorPago >= atual.valorTotal ? 'pago' : parse.data.valorPago > 0 ? 'parcial' : 'pendente'
  const pagamento = await prisma.pagamento.update({
    where: { id: req.params.id },
    data: { ...parse.data, status, dataPagamento: status === 'pago' ? new Date() : null },
  })
  return res.json(pagamento)
}
