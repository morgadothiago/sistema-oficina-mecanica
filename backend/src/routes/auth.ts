import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { prisma } from '../lib/prisma'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import type { TrialInfo, UserMetadata } from '../interfaces/trial.interface'

const router = Router()

const JWKS = createRemoteJWKSet(
  new URL('https://gpzoewuxbexlpuumxbbn.supabase.co/auth/v1/.well-known/jwks.json')
)

function calcularDiasRestantes(fim: Date): number {
  const agora = new Date()
  const diff = fim.getTime() - agora.getTime()
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}

function buildTrialInfo(trial: { status: string; fim: Date } | null): TrialInfo | undefined {
  if (!trial) return undefined
  return {
    status: trial.status as TrialInfo['status'],
    fim: trial.fim.toISOString(),
    diasRestantes: calcularDiasRestantes(trial.fim),
  }
}

router.use(autenticar)

router.get('/me', async (req, res) => {
  const usuarioId = req.usuarioId!

  const perfilExistente = await prisma.perfil.findUnique({
    where: { id: usuarioId },
    select: {
      id: true,
      nome: true,
      papel: true,
      oficinaId: true,
      trial: { select: { status: true, fim: true } },
    },
  })

  if (perfilExistente) {
    // Perfil existe mas não tem oficina — verificar se há convite pendente para auto-aceitar
    if (!perfilExistente.oficinaId) {
      // Precisamos do email do JWT para buscar o convite
      const authHeader = req.headers.authorization!
      const token = authHeader.split(' ')[1]
      const { payload: mePayload } = await jwtVerify(token, JWKS)
      const emailUsuario = mePayload.email as string | undefined

      if (emailUsuario) {
        const agora = new Date()
        const convitePendente = await prisma.convite.findFirst({
          where: {
            email: emailUsuario,
            usado: false,
            expiresAt: { gt: agora },
          },
          orderBy: { criadoEm: 'desc' },
        })

        if (convitePendente) {
          const perfilAtualizado = await prisma.$transaction(async (tx) => {
            const updated = await tx.perfil.update({
              where: { id: usuarioId },
              data: { oficinaId: convitePendente.oficinaId, papel: convitePendente.papel },
            })
            await tx.convite.update({
              where: { id: convitePendente.id },
              data: { usado: true },
            })
            return updated
          })

          return res.json({
            id: perfilAtualizado.id,
            nome: perfilAtualizado.nome,
            papel: perfilAtualizado.papel,
            oficinaId: perfilAtualizado.oficinaId,
            trial: buildTrialInfo(perfilExistente.trial),
          })
        }
      }
    }

    return res.json({
      id: perfilExistente.id,
      nome: perfilExistente.nome,
      papel: perfilExistente.papel,
      oficinaId: perfilExistente.oficinaId,
      trial: buildTrialInfo(perfilExistente.trial),
    })
  }

  // First login: read user_metadata from JWT and bootstrap the account
  const authHeader = req.headers.authorization!
  const token = authHeader.split(' ')[1]
  const { payload } = await jwtVerify(token, JWKS)
  const meta = (payload.user_metadata ?? {}) as UserMetadata

  if (!meta.cpfCnpj || !meta.nomeOficina || !meta.nome) {
    // No metadata — create bare profile for manual setup flow
    const perfil = await prisma.perfil.create({
      data: { id: usuarioId, nome: meta.nome ?? 'Usuário', papel: 'admin' },
    })
    return res.json({ id: perfil.id, nome: perfil.nome, papel: perfil.papel, oficinaId: null })
  }

  const cpfCnpjLimpo = meta.cpfCnpj.replace(/\D/g, '')
  const trialFim = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)

  const { perfil, trial } = await prisma.$transaction(async (tx) => {
    const oficina = await tx.oficina.create({
      data: {
        nome: meta.nomeOficina!,
        telefone: meta.telefone ?? undefined,
      },
    })

    const perfil = await tx.perfil.create({
      data: {
        id: usuarioId,
        nome: meta.nome!,
        papel: 'admin',
        oficinaId: oficina.id,
      },
    })

    const trial = await tx.trial.create({
      data: {
        perfilId: perfil.id,
        cpfCnpj: cpfCnpjLimpo,
        tipo: cpfCnpjLimpo.length === 11 ? 'cpf' : 'cnpj',
        fim: trialFim,
      },
    })

    return { perfil, trial }
  })

  return res.status(201).json({
    id: perfil.id,
    nome: perfil.nome,
    papel: perfil.papel,
    oficinaId: perfil.oficinaId,
    trial: buildTrialInfo(trial),
  })
})

export default router
