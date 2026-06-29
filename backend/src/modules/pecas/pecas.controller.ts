import { Request, Response, NextFunction } from 'express'
import { pecasService } from './pecas.service'
import { criarPecaDTO, atualizarPecaDTO, ajustarEstoqueDTO } from './pecas.dto'
import { tenantFilter } from '../../lib/tenantFilter'

export const pecasController = {
  async listar(req: Request, res: Response, next: NextFunction) {
    try {
      const { busca } = req.query as Record<string, string>
      res.json(await pecasService.listar(tenantFilter(req), { busca }))
    } catch (e) { next(e) }
  },

  async estoqueBaixo(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await pecasService.estoqueBaixo(tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await pecasService.getById(req.params.id, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async criar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = criarPecaDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.status(201).json(await pecasService.criar(parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async atualizar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = atualizarPecaDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await pecasService.atualizar(req.params.id, parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async ajustarEstoque(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = ajustarEstoqueDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await pecasService.ajustarEstoque(req.params.id, parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async excluir(req: Request, res: Response, next: NextFunction) {
    try {
      await pecasService.excluir(req.params.id, tenantFilter(req))
      res.status(204).send()
    } catch (e) { next(e) }
  },
}
