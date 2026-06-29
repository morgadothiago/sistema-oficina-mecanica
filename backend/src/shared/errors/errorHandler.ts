import { Request, Response, NextFunction } from 'express'
import { AppError } from './AppError'
import { ZodError } from 'zod'

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message, code: err.code })
  }
  if (err instanceof ZodError) {
    return res.status(400).json({ error: 'Dados inválidos', details: err.flatten() })
  }
  console.error(err)
  return res.status(500).json({ error: 'Erro interno do servidor' })
}
