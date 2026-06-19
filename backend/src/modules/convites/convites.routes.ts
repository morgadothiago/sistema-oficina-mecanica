import { Router } from 'express'
import { autenticar } from '../../middlewares/autenticar'
import { convitesController } from './convites.controller'

const router = Router()

// GET e POST /:token/usar são públicos ou semi-autenticados
router.get('/:token',       convitesController.get)        // público

router.use(autenticar)
router.get('/',             convitesController.listar)      // admin da oficina
router.post('/',            convitesController.criar)       // admin da oficina
router.post('/:token/usar', convitesController.usar)       // usuário autenticado sem oficina

export default router
