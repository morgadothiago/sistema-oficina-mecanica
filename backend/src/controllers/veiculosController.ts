import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { tenantFilter } from '../lib/tenantFilter'
import { z } from 'zod'

const schema = z.object({
  placa: z.string().min(7).max(8),
  marca: z.string().min(1),
  modelo: z.string().min(1),
  ano: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  cor: z.string().optional(),
  km: z.number().int().optional(),
  clienteId: z.string().uuid(),
})

export async function listarVeiculos(req: Request, res: Response) {
  const { busca, clienteId } = req.query
  const tenant = tenantFilter(req)
  const where: Record<string, unknown> = { ...tenant }
  if (busca) where.OR = [
    { placa: { contains: String(busca).toUpperCase() } },
    { marca: { contains: String(busca), mode: 'insensitive' } },
    { modelo: { contains: String(busca), mode: 'insensitive' } },
  ]
  if (clienteId) where.clienteId = String(clienteId)
  const veiculos = await prisma.veiculo.findMany({ where, include: { cliente: true, _count: { select: { ordens: true } } }, orderBy: { criadoEm: 'desc' } })
  return res.json(veiculos)
}

export async function getVeiculo(req: Request, res: Response) {
  const veiculo = await prisma.veiculo.findFirst({
    where: { id: req.params.id, ...tenantFilter(req) },
    include: { cliente: true, ordens: { orderBy: { criadoEm: 'desc' }, take: 10 } },
  })
  if (!veiculo) return res.status(404).json({ error: 'Veículo não encontrado' })
  return res.json(veiculo)
}

export async function criarVeiculo(req: Request, res: Response) {
  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
  const veiculo = await prisma.veiculo.create({
    data: { ...parse.data, placa: parse.data.placa.toUpperCase(), ...tenantFilter(req) },
    include: { cliente: true },
  })
  return res.status(201).json(veiculo)
}

export async function atualizarVeiculo(req: Request, res: Response) {
  const parse = schema.partial().safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
  const existing = await prisma.veiculo.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!existing) return res.status(404).json({ error: 'Veículo não encontrado' })
  const data: Record<string, unknown> = { ...parse.data }
  if (typeof data.placa === 'string') data.placa = data.placa.toUpperCase()
  const veiculo = await prisma.veiculo.update({ where: { id: req.params.id }, data, include: { cliente: true } })
  return res.json(veiculo)
}

export async function excluirVeiculo(req: Request, res: Response) {
  const existing = await prisma.veiculo.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!existing) return res.status(404).json({ error: 'Veículo não encontrado' })
  await prisma.veiculo.delete({ where: { id: req.params.id } })
  return res.status(204).send()
}
