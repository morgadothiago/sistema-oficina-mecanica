import { Request, Response, NextFunction } from 'express'
import { veiculosService } from './veiculos.service'
import { criarVeiculoDTO, atualizarVeiculoDTO } from './veiculos.dto'
import { tenantFilter } from '../../lib/tenantFilter'

export const veiculosController = {
  async listar(req: Request, res: Response, next: NextFunction) {
    try {
      const { busca, clienteId } = req.query as Record<string, string>
      res.json(await veiculosService.listar(tenantFilter(req), { busca, clienteId }))
    } catch (e) { next(e) }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await veiculosService.getById(req.params.id, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async criar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = criarVeiculoDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.status(201).json(await veiculosService.criar(parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async atualizar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = atualizarVeiculoDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await veiculosService.atualizar(req.params.id, parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async excluir(req: Request, res: Response, next: NextFunction) {
    try {
      await veiculosService.excluir(req.params.id, tenantFilter(req))
      res.status(204).send()
    } catch (e) { next(e) }
  },
}
