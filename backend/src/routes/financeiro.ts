import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { requireTenant } from '../middlewares/requireTenant'
import { somenteAdmin } from '../middlewares/somenteAdmin'
import { resumo, listarPagamentos, criarPagamento, atualizarPagamento } from '../controllers/financeiroController'

const router = Router()
router.use(autenticar)
router.use(requireTenant)
router.use(somenteAdmin)
router.get('/resumo', resumo)
router.get('/pagamentos', listarPagamentos)
router.post('/pagamentos', criarPagamento)
router.put('/pagamentos/:id', atualizarPagamento)
export default router
