import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { requireTenant } from '../middlewares/requireTenant'
import { listarOrdens, getOrdem, criarOrdem, atualizarOrdem, atualizarStatus, adicionarItem, removerItem } from '../controllers/ordensController'

const router = Router()
router.use(autenticar)
router.use(requireTenant)
router.get('/', listarOrdens)
router.get('/:id', getOrdem)
router.post('/', criarOrdem)
router.put('/:id', atualizarOrdem)
router.patch('/:id/status', atualizarStatus)
router.post('/:id/itens', adicionarItem)
router.delete('/:id/itens/:itemId', removerItem)
export default router
