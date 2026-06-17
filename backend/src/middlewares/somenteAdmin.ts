import { Request, Response, NextFunction } from 'express'

export function somenteAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.papel !== 'admin') {
    return res.status(403).json({ error: 'Acesso restrito a administradores' })
  }
  next()
}
