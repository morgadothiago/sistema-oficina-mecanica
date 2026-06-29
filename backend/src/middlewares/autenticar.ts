import { createRemoteJWKSet, jwtVerify } from 'jose'
import { Request, Response, NextFunction } from 'express'
import { prisma } from '../lib/prisma'

declare global {
  namespace Express {
    interface Request {
      usuarioId?: string
      papel?: string
      oficinaId?: string
      tenantAtivo?: boolean
      trialStatus?: string
      emailJwt?: string
    }
  }
}

const JWKS = createRemoteJWKSet(
  new URL('https://gpzoewuxbexlpuumxbbn.supabase.co/auth/v1/.well-known/jwks.json')
)

export async function autenticar(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não fornecido' })
  }
  const token = authHeader.split(' ')[1]
  try {
    const { payload } = await jwtVerify(token, JWKS)
    req.usuarioId = payload.sub as string
    req.emailJwt = payload.email as string | undefined

    const perfil = await prisma.perfil.findUnique({
      where: { id: req.usuarioId },
      select: {
        papel: true,
        oficinaId: true,
        oficina: { select: { ativa: true } },
        trial: { select: { id: true, status: true, fim: true } },
      },
    })

    req.papel = perfil?.papel ?? 'atendente'
    req.oficinaId = perfil?.oficinaId ?? undefined
    req.tenantAtivo = perfil?.oficina?.ativa ?? true

    if (perfil?.trial) {
      const trial = perfil.trial
      const agora = new Date()

      if (trial.status === 'expirado') {
        return res.status(402).json({ error: 'trial_expirado' })
      }

      if (trial.status === 'ativo' && trial.fim < agora) {
        await prisma.trial.update({
          where: { id: trial.id },
          data: { status: 'expirado' },
        })
        return res.status(402).json({ error: 'trial_expirado' })
      }

      req.trialStatus = trial.status
    }

    next()
  } catch {
    return res.status(401).json({ error: 'Token inválido ou expirado' })
  }
}
