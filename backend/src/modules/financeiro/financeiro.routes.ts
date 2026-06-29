import { Router } from 'express'
import { autenticar } from '../../middlewares/autenticar'
import { requireTenant } from '../../middlewares/requireTenant'
import { financeiroController } from './financeiro.controller'

const router = Router()
router.use(autenticar)
router.use(requireTenant)

router.get('/resumo',        financeiroController.resumo)
router.get('/pagamentos',    financeiroController.listarPagamentos)
router.post('/pagamentos',   financeiroController.criarPagamento)
router.patch('/pagamentos/:id', financeiroController.atualizarPagamento)

export default router
