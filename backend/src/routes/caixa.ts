import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { requireTenant } from '../middlewares/requireTenant'
import { somenteAdmin } from '../middlewares/somenteAdmin'
import { abrirCaixa, fecharCaixa, caixaAtual, criarMovimentacao, extrato, historicoCaixas } from '../controllers/caixaController'

const router = Router()
router.use(autenticar)
router.use(requireTenant)
router.use(somenteAdmin)

router.post('/abrir', abrirCaixa)
router.post('/fechar', fecharCaixa)
router.get('/atual', caixaAtual)
router.post('/movimentacao', criarMovimentacao)
router.get('/extrato', extrato)
router.get('/historico', historicoCaixas)

export default router
