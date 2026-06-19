import { Request, Response, NextFunction } from 'express'
import { caixaService } from './caixa.service'
import { abrirCaixaDTO, fecharCaixaDTO, criarMovimentacaoDTO } from './caixa.dto'
import { tenantFilter } from '../../lib/tenantFilter'

export const caixaController = {
  async abrir(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = abrirCaixaDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.status(201).json(await caixaService.abrir(parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async fechar(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = fecharCaixaDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.json(await caixaService.fechar(parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async atual(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await caixaService.atual(tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async criarMovimentacao(req: Request, res: Response, next: NextFunction) {
    try {
      const parse = criarMovimentacaoDTO.safeParse(req.body)
      if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
      res.status(201).json(await caixaService.criarMovimentacao(parse.data, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async extrato(req: Request, res: Response, next: NextFunction) {
    try {
      const { inicio, fim } = req.query as Record<string, string>
      res.json(await caixaService.extrato({ inicio, fim }, tenantFilter(req)))
    } catch (e) { next(e) }
  },

  async historico(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await caixaService.historico(tenantFilter(req)))
    } catch (e) { next(e) }
  },
}
