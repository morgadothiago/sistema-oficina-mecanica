import { Router } from 'express'
import { autenticar } from '../../middlewares/autenticar'
import { requireTenant } from '../../middlewares/requireTenant'
import { caixaController } from './caixa.controller'

const router = Router()
router.use(autenticar)
router.use(requireTenant)

router.get('/atual',          caixaController.atual)
router.post('/abrir',         caixaController.abrir)
router.post('/fechar',        caixaController.fechar)
router.post('/movimentacoes', caixaController.criarMovimentacao)
router.get('/extrato',        caixaController.extrato)
router.get('/historico',      caixaController.historico)

export default router
