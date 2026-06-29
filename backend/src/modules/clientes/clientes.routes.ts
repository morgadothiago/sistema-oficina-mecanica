import { Router } from 'express'
import { autenticar } from '../../middlewares/autenticar'
import { requireTenant } from '../../middlewares/requireTenant'
import { clientesController } from './clientes.controller'

const router = Router()
router.use(autenticar)
router.use(requireTenant)

router.get('/',     clientesController.listar)
router.post('/',    clientesController.criar)
router.get('/:id',  clientesController.getById)
router.patch('/:id', clientesController.atualizar)
router.delete('/:id', clientesController.excluir)

export default router
