import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { z } from 'zod'
import type {
  CriarConviteResponse,
  ConvitePublicoResponse,
  UsarConviteResponse,
  ConviteListItem,
} from '../interfaces/convite.interface'

const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:5173'
const SETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000

// ─────────────────────────────────────────────
// POST /api/convites  (autenticado, papel=admin)
// ─────────────────────────────────────────────
export async function criarConvite(req: Request, res: Response): Promise<Response> {
  const schema = z.object({
    email: z.string().email(),
    papel: z.enum(['admin', 'atendente']),
  })

  const parse = schema.safeParse(req.body)
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })

  const { email, papel } = parse.data
  const oficinaId = req.oficinaId

  if (!oficinaId) return res.status(403).json({ error: 'Sem oficina vinculada' })

  const oficina = await prisma.oficina.findUnique({
    where: { id: oficinaId },
    include: { _count: { select: { perfis: true } } },
  })

  if (!oficina) return res.status(404).json({ error: 'Oficina não encontrada' })

  // Trial não pode convidar usuários
  if (oficina.plano === 'trial') {
    return res.status(403).json({ error: 'plano_trial_nao_permite_convites' })
  }

  // Verificar limite de usuários
  if (oficina._count.perfis >= oficina.maxUsuarios) {
    return res.status(403).json({ error: 'limite_usuarios_atingido' })
  }

  // Email já tem Perfil na mesma oficina?
  const perfilExistente = await prisma.perfil.findFirst({
    where: { oficina: { id: oficinaId }, id: email },
  })
  // Busca por email no supabase não é direta — verificamos por convite existente já aceito
  // O Perfil.id é o UUID do Supabase, não o email. Verificamos convites já usados com esse email.
  const conviteUsado = await prisma.convite.findFirst({
    where: { email, oficinaId, usado: true },
  })
  if (perfilExistente || conviteUsado) {
    return res.status(409).json({ error: 'email_ja_pertence_a_oficina' })
  }

  const expiresAt = new Date(Date.now() + SETE_DIAS_MS)

  const convite = await prisma.convite.create({
    data: { email, papel, oficinaId, expiresAt },
  })

  const response: CriarConviteResponse = {
    conviteUrl: `${FRONTEND_URL}/aceitar-convite/${convite.token}`,
    token: convite.token,
  }
  return res.status(201).json(response)
}

// ─────────────────────────────────────────────
// GET /api/convites/:token  (público)
// ─────────────────────────────────────────────
export async function getConvite(req: Request, res: Response): Promise<Response> {
  const { token } = req.params

  const convite = await prisma.convite.findUnique({
    where: { token },
    include: { oficina: { select: { nome: true } } },
  })

  if (!convite) return res.status(404).json({ error: 'Convite não encontrado' })

  const agora = new Date()
  const valido = !convite.usado && convite.expiresAt > agora

  const response: ConvitePublicoResponse = {
    email: convite.email,
    papel: convite.papel,
    nomeOficina: convite.oficina.nome,
    expiresAt: convite.expiresAt.toISOString(),
    valido,
  }
  return res.json(response)
}

// ─────────────────────────────────────────────
// POST /api/convites/:token/usar  (autenticado)
// ─────────────────────────────────────────────
export async function usarConvite(req: Request, res: Response): Promise<Response> {
  const { token } = req.params
  const usuarioId = req.usuarioId!
  const emailJwt = req.emailJwt

  const convite = await prisma.convite.findUnique({
    where: { token },
    include: { oficina: { select: { id: true } } },
  })

  if (!convite) return res.status(404).json({ error: 'Convite não encontrado' })

  const agora = new Date()
  if (convite.usado) return res.status(410).json({ error: 'convite_ja_usado' })
  if (convite.expiresAt <= agora) return res.status(410).json({ error: 'convite_expirado' })

  // Email do JWT deve coincidir com o email do convite
  if (emailJwt && emailJwt !== convite.email) {
    return res.status(403).json({ error: 'email_nao_corresponde_ao_convite' })
  }

  // Se perfil já tem oficina, rejeitar
  const perfilAtual = await prisma.perfil.findUnique({
    where: { id: usuarioId },
    select: { oficinaId: true },
  })
  if (perfilAtual?.oficinaId) {
    return res.status(409).json({ error: 'usuario_ja_pertence_a_uma_oficina' })
  }

  const perfilAtualizado = await prisma.$transaction(async (tx) => {
    const updated = await tx.perfil.update({
      where: { id: usuarioId },
      data: { oficinaId: convite.oficinaId, papel: convite.papel },
    })

    await tx.convite.update({
      where: { token },
      data: { usado: true },
    })

    return updated
  })

  const response: UsarConviteResponse = {
    id: perfilAtualizado.id,
    nome: perfilAtualizado.nome,
    papel: perfilAtualizado.papel,
    oficinaId: perfilAtualizado.oficinaId,
  }
  return res.json(response)
}

// ─────────────────────────────────────────────
// GET /api/convites  (autenticado, papel=admin)
// ─────────────────────────────────────────────
export async function listarConvites(req: Request, res: Response): Promise<Response> {
  const oficinaId = req.oficinaId
  if (!oficinaId) return res.status(403).json({ error: 'Sem oficina vinculada' })

  const convites = await prisma.convite.findMany({
    where: { oficinaId },
    orderBy: { criadoEm: 'desc' },
  })

  const response: ConviteListItem[] = convites.map((c) => ({
    id: c.id,
    email: c.email,
    papel: c.papel,
    usado: c.usado,
    expiresAt: c.expiresAt.toISOString(),
    criadoEm: c.criadoEm.toISOString(),
  }))

  return res.json(response)
}
