import { Router } from 'express'
import { autenticar } from '../../middlewares/autenticar'
import { requireTenant } from '../../middlewares/requireTenant'
import { ordensController } from './ordens.controller'

const router = Router()
router.use(autenticar)
router.use(requireTenant)

router.get('/',                      ordensController.listar)
router.post('/',                     ordensController.criar)
router.get('/:id',                   ordensController.getById)
router.patch('/:id',                 ordensController.atualizar)
router.patch('/:id/status',          ordensController.atualizarStatus)
router.post('/:id/itens',            ordensController.adicionarItem)
router.delete('/:id/itens/:itemId',  ordensController.removerItem)

export default router
