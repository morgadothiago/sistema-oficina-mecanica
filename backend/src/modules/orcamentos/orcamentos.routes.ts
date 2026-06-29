import { Router } from 'express'
import { autenticar } from '../../middlewares/autenticar'
import { requireTenant } from '../../middlewares/requireTenant'
import { orcamentosController } from './orcamentos.controller'

const router = Router()
router.use(autenticar)
router.use(requireTenant)

router.get('/',                  orcamentosController.listar)
router.post('/',                 orcamentosController.criar)
router.get('/:id',               orcamentosController.getById)
router.patch('/:id',             orcamentosController.atualizar)
router.patch('/:id/status',      orcamentosController.atualizarStatus)
router.post('/:id/converter',    orcamentosController.converterEmOS)
router.delete('/:id',            orcamentosController.excluir)

export default router
