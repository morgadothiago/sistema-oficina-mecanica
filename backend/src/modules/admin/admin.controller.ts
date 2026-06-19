import { Request, Response, NextFunction } from 'express'
import { adminService } from './admin.service'
import { criarOficinaDTO, atualizarOficinaDTO, ativarPlanoDTO, atualizarUsuarioDTO } from './admin.dto'

export const adminController = {
  async listarOficinas(_req: Request, res: Response, next: NextFunction) {
    try { res.json(await adminService.listarOficinas()) } catch (e) { next(e) }
  },

  async getOficina(req: Request, res: Response, next: NextFunction) {
    try { res.json(await adminService.getOficina(req.params.id)) } catch (e) { next(e) }
  },

  async criarOficina(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = criarOficinaDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.status(201).json(await adminService.criarOficina(parse.data))
    } catch (e) { next(e) }
  },

  async atualizarOficina(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = atualizarOficinaDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await adminService.atualizarOficina(req.params.id, parse.data as Record<string, unknown>))
    } catch (e) { next(e) }
  },

  async excluirOficina(req: Request, res: Response, next: NextFunction) {
    try {
      await adminService.excluirOficina(req.params.id)
      res.status(204).send()
    } catch (e) { next(e) }
  },

  async ativarPlano(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = ativarPlanoDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await adminService.ativarPlano(req.params.id, parse.data))
    } catch (e) { next(e) }
  },

  async listarUsuarios(req: Request, res: Response, next: NextFunction) {
    try {
      const { oficinaId } = req.query as Record<string, string>
      res.json(await adminService.listarUsuarios(oficinaId))
    } catch (e) { next(e) }
  },

  async atualizarUsuario(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = atualizarUsuarioDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await adminService.atualizarUsuario(req.params.id, parse.data))
    } catch (e) { next(e) }
  },

  async stats(_req: Request, res: Response, next: NextFunction) {
    try { res.json(await adminService.stats()) } catch (e) { next(e) }
  },
}
