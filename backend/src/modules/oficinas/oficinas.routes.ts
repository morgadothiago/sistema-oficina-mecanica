import { Router } from 'express'
import { autenticar } from '../../middlewares/autenticar'
import { oficinasController } from './oficinas.controller'

const router = Router()
router.use(autenticar)

router.post('/setup',      oficinasController.setup)
router.get('/minha',       oficinasController.getMinha)
router.patch('/minha',     oficinasController.atualizar)
router.patch('/branding',  oficinasController.atualizarBranding)

export default router
