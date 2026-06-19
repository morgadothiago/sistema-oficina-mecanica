import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { tenantFilter } from '../lib/tenantFilter'
import { z } from 'zod'

const schema = z.object({
  nome: z.string().min(1),
  codigo: z.string().optional(),
  descricao: z.string().optional(),
  quantidadeEstoque: z.number().min(0).default(0),
  estoqueMinimo: z.number().min(0).default(1),
  precoCusto: z.number().min(0).default(0),
  precoVenda: z.number().min(0).default(0),
  unidade: z.enum(['un', 'm', 'kg', 'l']).default('un'),
})

export async function listarPecas(req: Request, res: Response) {
  const { busca } = req.query
  const tenant = tenantFilter(req)
  const where = busca ? {
    ...tenant,
    OR: [
      { nome: { contains: String(busca), mode: 'insensitive' as const } },
      { codigo: { contains: String(busca), mode: 'insensitive' as const } },
    ],
  } : tenant
  const pecas = await prisma.peca.findMany({ where, orderBy: { nome: 'asc' } })
  return res.json(pecas.map((p) => ({ ...p, estoqueAbaixoMinimo: p.quantidadeEstoque < p.estoqueMinimo })))
}

export async function estoqueBaixo(req: Request, res: Response) {
  const pecas = await prisma.peca.findMany({ where: tenantFilter(req), orderBy: { nome: 'asc' } })
  const baixo = pecas.filter((p) => p.quantidadeEstoque < p.estoqueMinimo)
  return res.json(baixo.map((p) => ({ ...p, estoqueAbaixoMinimo: true })))
}

export async function getPeca(req: Request, res: Response) {
  const peca = await prisma.peca.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!peca) return res.status(404).json({ error: 'Peça não encontrada' })
  return res.json({ ...peca, estoqueAbaixoMinimo: peca.quantidadeEstoque < peca.estoqueMinimo })
}

export async function criarPeca(req: Request, res: Response) {
  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
  const peca = await prisma.peca.create({ data: { ...parse.data, ...tenantFilter(req) } })
  return res.status(201).json(peca)
}

export async function atualizarPeca(req: Request, res: Response) {
  const parse = schema.partial().safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
  const existing = await prisma.peca.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!existing) return res.status(404).json({ error: 'Peça não encontrada' })
  const peca = await prisma.peca.update({ where: { id: req.params.id }, data: parse.data })
  return res.json(peca)
}

export async function ajustarEstoque(req: Request, res: Response) {
  const { tipo, quantidade } = req.body as { tipo: 'entrada' | 'saida'; quantidade: number }
  if (!['entrada', 'saida'].includes(tipo) || !quantidade) return res.status(400).json({ error: 'tipo e quantidade obrigatórios' })
  const existing = await prisma.peca.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!existing) return res.status(404).json({ error: 'Peça não encontrada' })
  const peca = await prisma.peca.update({
    where: { id: req.params.id },
    data: { quantidadeEstoque: tipo === 'entrada' ? { increment: quantidade } : { decrement: quantidade } },
  })
  return res.json(peca)
}

export async function excluirPeca(req: Request, res: Response) {
  const existing = await prisma.peca.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!existing) return res.status(404).json({ error: 'Peça não encontrada' })
  await prisma.peca.delete({ where: { id: req.params.id } })
  return res.status(204).send()
}
