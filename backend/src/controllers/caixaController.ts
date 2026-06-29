import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { tenantFilter } from '../lib/tenantFilter'
import { z } from 'zod'

export async function abrirCaixa(req: Request, res: Response) {
  const schema = z.object({
    saldoInicial: z.number().min(0).default(0),
    observacoes: z.string().optional(),
  })
  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })

  const aberto = await prisma.caixa.findFirst({ where: { status: 'aberto', ...tenantFilter(req) } })
  if (aberto) return res.status(400).json({ error: 'Já existe um caixa aberto. Feche-o antes de abrir outro.' })

  const caixa = await prisma.caixa.create({
    data: { saldoInicial: parse.data.saldoInicial, observacoes: parse.data.observacoes, ...tenantFilter(req) },
  })
  return res.status(201).json(caixa)
}

export async function fecharCaixa(req: Request, res: Response) {
  const schema = z.object({
    observacoes: z.string().optional(),
  })
  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })

  const caixa = await prisma.caixa.findFirst({
    where: { status: 'aberto', ...tenantFilter(req) },
    include: { movimentacoes: true },
  })
  if (!caixa) return res.status(400).json({ error: 'Nenhum caixa aberto' })

  const totalEntradas = caixa.movimentacoes
    .filter(m => m.tipo === 'entrada')
    .reduce((acc, m) => acc + m.valor, 0)
  const totalSaidas = caixa.movimentacoes
    .filter(m => m.tipo === 'saida')
    .reduce((acc, m) => acc + m.valor, 0)
  const saldoFinal = caixa.saldoInicial + totalEntradas - totalSaidas

  const atualizado = await prisma.caixa.update({
    where: { id: caixa.id },
    data: { status: 'fechado', saldoFinal, dataFechamento: new Date(), observacoes: parse.data.observacoes },
  })
  return res.json(atualizado)
}

export async function caixaAtual(req: Request, res: Response) {
  const caixa = await prisma.caixa.findFirst({
    where: { status: 'aberto', ...tenantFilter(req) },
    include: { movimentacoes: { orderBy: { dataHora: 'desc' } } },
  })
  if (!caixa) return res.json(null)

  const totalEntradas = caixa.movimentacoes
    .filter(m => m.tipo === 'entrada')
    .reduce((acc, m) => acc + m.valor, 0)
  const totalSaidas = caixa.movimentacoes
    .filter(m => m.tipo === 'saida')
    .reduce((acc, m) => acc + m.valor, 0)

  return res.json({
    ...caixa,
    totalEntradas,
    totalSaidas,
    saldoAtual: caixa.saldoInicial + totalEntradas - totalSaidas,
  })
}

export async function criarMovimentacao(req: Request, res: Response) {
  const schema = z.object({
    tipo: z.enum(['entrada', 'saida']),
    descricao: z.string().min(1, 'Descrição obrigatória'),
    valor: z.number().positive('Valor deve ser positivo'),
    formaPagamento: z.enum(['dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'outro']).optional(),
    pagamentoOsId: z.string().uuid().optional(),
  })
  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })

  const caixa = await prisma.caixa.findFirst({ where: { status: 'aberto', ...tenantFilter(req) } })
  if (!caixa) return res.status(400).json({ error: 'Nenhum caixa aberto' })

  const mov = await prisma.movimentacaoCaixa.create({
    data: { ...parse.data, caixaId: caixa.id },
  })
  return res.status(201).json(mov)
}

export async function extrato(req: Request, res: Response) {
  const { inicio, fim } = req.query
  const where: Record<string, unknown> = { caixa: tenantFilter(req) }
  if (inicio || fim) {
    const dataHora: Record<string, Date> = {}
    if (inicio) dataHora.gte = new Date(String(inicio))
    if (fim) dataHora.lte = new Date(String(fim))
    where.dataHora = dataHora
  }
  const movimentacoes = await prisma.movimentacaoCaixa.findMany({
    where,
    orderBy: { dataHora: 'desc' },
    include: { caixa: { select: { id: true, status: true } } },
  })
  return res.json(movimentacoes)
}

export async function historicoCaixas(req: Request, res: Response) {
  const caixas = await prisma.caixa.findMany({
    where: { status: 'fechado', ...tenantFilter(req) },
    orderBy: { dataFechamento: 'desc' },
    include: {
      movimentacoes: { select: { tipo: true, valor: true } },
    },
  })
  const result = caixas.map(c => {
    const totalEntradas = c.movimentacoes
      .filter(m => m.tipo === 'entrada')
      .reduce((acc, m) => acc + m.valor, 0)
    const totalSaidas = c.movimentacoes
      .filter(m => m.tipo === 'saida')
      .reduce((acc, m) => acc + m.valor, 0)
    return { ...c, totalEntradas, totalSaidas }
  })
  return res.json(result)
}
