import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { requireTenant } from '../middlewares/requireTenant'
import { listarPecas, estoqueBaixo, getPeca, criarPeca, atualizarPeca, ajustarEstoque, excluirPeca } from '../controllers/pecasController'

const router = Router()
router.use(autenticar)
router.use(requireTenant)
router.get('/', listarPecas)
router.get('/estoque-baixo', estoqueBaixo)
router.get('/:id', getPeca)
router.post('/', criarPeca)
router.put('/:id', atualizarPeca)
router.patch('/:id/estoque', ajustarEstoque)
router.delete('/:id', excluirPeca)
export default router
