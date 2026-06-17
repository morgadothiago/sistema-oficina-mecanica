import { createRemoteJWKSet, jwtVerify } from 'jose'
import { Request, Response, NextFunction } from 'express'
import { prisma } from '../lib/prisma'

declare global {
  namespace Express {
    interface Request {
      usuarioId?: string
      papel?: string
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

    const perfil = await prisma.perfil.findUnique({ where: { id: req.usuarioId } })
    req.papel = perfil?.papel ?? 'atendente'

    next()
  } catch {
    return res.status(401).json({ error: 'Token inválido ou expirado' })
  }
}
