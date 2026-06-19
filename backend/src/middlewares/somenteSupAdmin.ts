import { Request, Response, NextFunction } from 'express'

export function somenteSupAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.papel !== 'super_admin') {
    return res.status(403).json({ error: 'Acesso restrito a super administradores' })
  }
  next()
}
