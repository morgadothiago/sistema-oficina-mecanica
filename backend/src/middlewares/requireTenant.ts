import { Request, Response, NextFunction } from 'express'

export function requireTenant(req: Request, res: Response, next: NextFunction) {
  if (req.papel === 'super_admin') return next()
  if (!req.oficinaId) {
    return res.status(403).json({ error: 'Perfil não associado a uma oficina. Configure sua conta em /api/oficinas/setup.' })
  }
  if (!req.tenantAtivo) {
    return res.status(403).json({ error: 'Oficina inativa. Entre em contato com o suporte.' })
  }
  next()
}
