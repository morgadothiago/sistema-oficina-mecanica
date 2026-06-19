import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { tenantFilter } from '../lib/tenantFilter'
import { z } from 'zod'

const schema = z.object({
  nome: z.string().min(2),
  telefone: z.string().min(10),
  email: z.string().email().optional().or(z.literal('')),
  cpf: z.string().optional(),
  endereco: z.string().optional(),
})

export async function listarClientes(req: Request, res: Response) {
  const { busca, pagina = '1', por_pagina = '20' } = req.query
  const skip = (Number(pagina) - 1) * Number(por_pagina)
  const tenant = tenantFilter(req)
  const where = busca ? {
    ...tenant,
    OR: [
      { nome: { contains: String(busca), mode: 'insensitive' as const } },
      { cpf: { contains: String(busca) } },
      { telefone: { contains: String(busca) } },
    ],
  } : tenant
  const [clientes, total] = await Promise.all([
    prisma.cliente.findMany({ where, skip, take: Number(por_pagina), orderBy: { nome: 'asc' }, include: { _count: { select: { veiculos: true } } } }),
    prisma.cliente.count({ where }),
  ])
  return res.json({ clientes, total, pagina: Number(pagina), por_pagina: Number(por_pagina) })
}

export async function getCliente(req: Request, res: Response) {
  const cliente = await prisma.cliente.findFirst({
    where: { id: req.params.id, ...tenantFilter(req) },
    include: { veiculos: { include: { ordens: { orderBy: { criadoEm: 'desc' }, take: 5 } } } },
  })
  if (!cliente) return res.status(404).json({ error: 'Cliente não encontrado' })
  return res.json(cliente)
}

export async function criarCliente(req: Request, res: Response) {
  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
  const data = { ...parse.data, email: parse.data.email || undefined, ...tenantFilter(req) }
  const cliente = await prisma.cliente.create({ data })
  return res.status(201).json(cliente)
}

export async function atualizarCliente(req: Request, res: Response) {
  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
  const existing = await prisma.cliente.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!existing) return res.status(404).json({ error: 'Cliente não encontrado' })
  const data = { ...parse.data, email: parse.data.email || undefined }
  const cliente = await prisma.cliente.update({ where: { id: req.params.id }, data })
  return res.json(cliente)
}

export async function excluirCliente(req: Request, res: Response) {
  const existing = await prisma.cliente.findFirst({ where: { id: req.params.id, ...tenantFilter(req) } })
  if (!existing) return res.status(404).json({ error: 'Cliente não encontrado' })
  const osAtiva = await prisma.ordemServico.findFirst({
    where: { veiculo: { clienteId: req.params.id }, status: { in: ['aberta', 'em_andamento'] }, ...tenantFilter(req) },
  })
  if (osAtiva) return res.status(409).json({ error: 'Cliente possui OS ativa e não pode ser excluído' })
  await prisma.cliente.delete({ where: { id: req.params.id } })
  return res.status(204).send()
}
