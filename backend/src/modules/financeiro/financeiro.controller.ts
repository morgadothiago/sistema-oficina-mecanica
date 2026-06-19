import { Request, Response, NextFunction } from 'express'
import { financeiroService } from './financeiro.service'
import { criarPagamentoDTO, atualizarPagamentoDTO } from './financeiro.dto'
import { tenantFilter } from '../../lib/tenantFilter'

export const financeiroController = {
  async resumo(req: Request, res: Response, next: NextFunction) {
    try {
      const { inicio, fim } = req.query as Record<string, string>
      res.json(await financeiroService.resumo({ inicio, fim }, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async listarPagamentos(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await financeiroService.listarPagamentos(tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async criarPagamento(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = criarPagamentoDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.status(201).json(await financeiroService.criarPagamento(parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async atualizarPagamento(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = atualizarPagamentoDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await financeiroService.atualizarPagamento(req.params.id, parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },
}
