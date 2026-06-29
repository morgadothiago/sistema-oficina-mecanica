import { Request, Response, NextFunction } from 'express'
import { clientesService } from './clientes.service'
import { criarClienteDTO, atualizarClienteDTO } from './clientes.dto'
import { tenantFilter } from '../../lib/tenantFilter'

export const clientesController = {
  async listar(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await clientesService.listar(tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await clientesService.getById(req.params.id, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async criar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = criarClienteDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.status(201).json(await clientesService.criar(parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async atualizar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = atualizarClienteDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await clientesService.atualizar(req.params.id, parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async excluir(req: Request, res: Response, next: NextFunction) {
    try {
      await clientesService.excluir(req.params.id, tenantFilter(req))
      res.status(204).send()
    } catch (e) { next(e) }
  },
}
