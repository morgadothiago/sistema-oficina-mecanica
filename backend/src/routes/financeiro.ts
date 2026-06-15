import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { resumo, listarPagamentos, criarPagamento, atualizarPagamento } from '../controllers/financeiroController'

const router = Router()
router.use(autenticar)
router.get('/resumo', resumo)
router.get('/pagamentos', listarPagamentos)
router.post('/pagamentos', criarPagamento)
router.put('/pagamentos/:id', atualizarPagamento)
export default router
