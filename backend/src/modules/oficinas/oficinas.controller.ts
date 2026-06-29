import { Request, Response, NextFunction } from 'express'
import { oficinasService } from './oficinas.service'
import { setupOficinaDTO, atualizarOficinaDTO, atualizarBrandingDTO } from './oficinas.dto'

export const oficinasController = {
  async setup(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = setupOficinaDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      const result = await oficinasService.setup(parse.data, req.usuarioId!, !!req.oficinaId)
      res.status(201).json(result)
    } catch (e) { next(e) }
  },

  async getMinha(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await oficinasService.getMinha(req.oficinaId))
    } catch (e) { next(e) }
  },

  async atualizar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = atualizarOficinaDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await oficinasService.atualizar(req.oficinaId!, parse.data as Record<string, unknown>))
    } catch (e) { next(e) }
  },

  async atualizarBranding(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = atualizarBrandingDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await oficinasService.atualizarBranding(req.oficinaId!, parse.data as Record<string, unknown>))
    } catch (e) { next(e) }
  },
}
