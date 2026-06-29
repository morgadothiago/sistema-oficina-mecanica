import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { requireTenant } from '../middlewares/requireTenant'
import { listarOrcamentos, getOrcamento, criarOrcamento, atualizarOrcamento, atualizarStatus, converterEmOS, excluirOrcamento } from '../controllers/orcamentosController'

const router = Router()
router.use(autenticar)
router.use(requireTenant)

router.get('/', listarOrcamentos)
router.post('/', criarOrcamento)
router.get('/:id', getOrcamento)
router.patch('/:id', atualizarOrcamento)
router.patch('/:id/status', atualizarStatus)
router.post('/:id/converter', converterEmOS)
router.delete('/:id', excluirOrcamento)

export default router
