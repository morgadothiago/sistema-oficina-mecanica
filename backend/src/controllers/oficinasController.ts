import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { z } from 'zod'

const schemaBase = z.object({
  nome: z.string().min(2),
  cnpj: z.string().optional(),
  telefone: z.string().optional(),
  endereco: z.string().optional(),
})

const schemaBranding = z.object({
  corPrimaria: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Cor inválida (use hex: #rrggbb)').optional().nullable(),
  corSecundaria: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Cor inválida (use hex: #rrggbb)').optional().nullable(),
  logoUrl: z.string().url('URL inválida').optional().nullable(),
})

const schemaAtualizar = schemaBase.merge(schemaBranding).partial()

// Creates a new Oficina and associates the authenticated user as admin.
// Used in first-time setup when user has no oficina yet.
export async function setupOficina(req: Request, res: Response) {
  const parse = schemaBase.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })

  if (req.oficinaId) {
    return res.status(409).json({ error: 'Usuário já está associado a uma oficina' })
  }

  const nomeUsuario = req.body.nomeUsuario as string | undefined
  if (!nomeUsuario || nomeUsuario.trim().length < 2) {
    return res.status(400).json({ error: 'nomeUsuario é obrigatório (mínimo 2 caracteres)' })
  }

  const { oficina, perfil } = await prisma.$transaction(async (tx) => {
    const oficina = await tx.oficina.create({ data: parse.data })
    const perfil = await tx.perfil.upsert({
      where: { id: req.usuarioId! },
      update: { oficinaId: oficina.id, papel: 'admin' },
      create: { id: req.usuarioId!, nome: nomeUsuario, papel: 'admin', oficinaId: oficina.id },
    })
    return { oficina, perfil }
  })

  return res.status(201).json({ oficina, perfil })
}

export async function getMinhaOficina(req: Request, res: Response) {
  if (!req.oficinaId) return res.status(403).json({ error: 'Sem oficina associada' })
  const oficina = await prisma.oficina.findUnique({ where: { id: req.oficinaId } })
  if (!oficina) return res.status(404).json({ error: 'Oficina não encontrada' })
  return res.json(oficina)
}

export async function atualizarOficina(req: Request, res: Response) {
  const parse = schemaAtualizar.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
  const oficina = await prisma.oficina.update({ where: { id: req.oficinaId! }, data: parse.data })
  return res.json(oficina)
}

export async function atualizarBranding(req: Request, res: Response) {
  const parse = schemaBranding.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
  const oficina = await prisma.oficina.update({ where: { id: req.oficinaId! }, data: parse.data })
  return res.json(oficina)
}
