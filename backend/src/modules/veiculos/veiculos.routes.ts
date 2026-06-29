import { Router } from 'express'
import { autenticar } from '../../middlewares/autenticar'
import { requireTenant } from '../../middlewares/requireTenant'
import { veiculosController } from './veiculos.controller'

const router = Router()
router.use(autenticar)
router.use(requireTenant)

router.get('/',      veiculosController.listar)
router.post('/',     veiculosController.criar)
router.get('/:id',   veiculosController.getById)
router.patch('/:id', veiculosController.atualizar)
router.delete('/:id', veiculosController.excluir)

export default router
