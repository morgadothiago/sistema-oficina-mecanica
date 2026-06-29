import { Request, Response, NextFunction } from 'express'
import { ordensService } from './ordens.service'
import { criarOrdemDTO, atualizarOrdemDTO, atualizarStatusDTO, adicionarItemDTO } from './ordens.dto'
import { tenantFilter } from '../../lib/tenantFilter'

export const ordensController = {
  async listar(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, clienteId, veiculoId } = req.query as Record<string, string>
      res.json(await ordensService.listar(tenantFilter(req), { status, clienteId, veiculoId }))
    } catch (e) { next(e) }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await ordensService.getById(req.params.id, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async criar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = criarOrdemDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.status(201).json(await ordensService.criar(parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async atualizar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = atualizarOrdemDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await ordensService.atualizar(req.params.id, parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async atualizarStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = atualizarStatusDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await ordensService.atualizarStatus(req.params.id, parse.data.status, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async adicionarItem(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = adicionarItemDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.status(201).json(await ordensService.adicionarItem(req.params.id, parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async removerItem(req: Request, res: Response, next: NextFunction) {
    try {
      await ordensService.removerItem(req.params.itemId, tenantFilter(req))
      res.status(204).send()
    } catch (e) { next(e) }
  },
}
