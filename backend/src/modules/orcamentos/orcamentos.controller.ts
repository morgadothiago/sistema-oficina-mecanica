import { Request, Response, NextFunction } from 'express'
import { orcamentosService } from './orcamentos.service'
import {
  criarOrcamentoDTO,
  atualizarOrcamentoDTO,
  atualizarStatusDTO,
  converterEmOSDTO,
} from './orcamentos.dto'
import { tenantFilter } from '../../lib/tenantFilter'

export const orcamentosController = {
  async listar(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, veiculoId } = req.query as Record<string, string>
      res.json(await orcamentosService.listar(tenantFilter(req), { status, veiculoId }))
    } catch (e) { next(e) }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await orcamentosService.getById(req.params.id, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async criar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = criarOrcamentoDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.status(201).json(await orcamentosService.criar(parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async atualizar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = atualizarOrcamentoDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await orcamentosService.atualizar(req.params.id, parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async atualizarStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = atualizarStatusDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await orcamentosService.atualizarStatus(req.params.id, parse.data.status, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async converterEmOS(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = converterEmOSDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.status(201).json(await orcamentosService.converterEmOS(req.params.id, parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async excluir(req: Request, res: Response, next: NextFunction) {
    try {
      await orcamentosService.excluir(req.params.id, tenantFilter(req))
      res.status(204).send()
    } catch (e) { next(e) }
  },
}
