import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { convitesService } from './convites.service'

const criarDTO = z.object({
  email: z.string().email(),
  papel: z.enum(['admin', 'atendente']),
})

export const convitesController = {
  async criar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = criarDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      if (!req.oficinaId) return res.status(403).json({ error: 'Sem oficina vinculada' })
      res.status(201).json(await convitesService.criar(parse.data, req.oficinaId))
    } catch (e) { next(e) }
  },

  async get(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await convitesService.get(req.params.token))
    } catch (e) { next(e) }
  },

  async usar(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await convitesService.usar(req.params.token, req.usuarioId!, req.emailJwt))
    } catch (e) { next(e) }
  },

  async listar(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.oficinaId) return res.status(403).json({ error: 'Sem oficina vinculada' })
      res.json(await convitesService.listar(req.oficinaId))
    } catch (e) { next(e) }
  },
}
