import { Router } from 'express'
import { autenticar } from '../../middlewares/autenticar'
import { requireTenant } from '../../middlewares/requireTenant'
import { pecasController } from './pecas.controller'

const router = Router()
router.use(autenticar)
router.use(requireTenant)

router.get('/',                      pecasController.listar)
router.get('/estoque-baixo',         pecasController.estoqueBaixo)
router.post('/',                     pecasController.criar)
router.get('/:id',                   pecasController.getById)
router.patch('/:id',                 pecasController.atualizar)
router.patch('/:id/estoque',         pecasController.ajustarEstoque)
router.delete('/:id',                pecasController.excluir)

export default router
