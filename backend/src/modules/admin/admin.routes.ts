import { Router } from 'express'
import { autenticar } from '../../middlewares/autenticar'
import { somenteSupAdmin } from '../../middlewares/somenteSupAdmin'
import { adminController } from './admin.controller'

const router = Router()
router.use(autenticar)
router.use(somenteSupAdmin)

router.get('/oficinas',                       adminController.listarOficinas)
router.post('/oficinas',                      adminController.criarOficina)
router.get('/oficinas/:id',                   adminController.getOficina)
router.patch('/oficinas/:id',                 adminController.atualizarOficina)
router.delete('/oficinas/:id',                adminController.excluirOficina)
router.patch('/oficinas/:id/plano',           adminController.ativarPlano)
router.get('/usuarios',                       adminController.listarUsuarios)
router.patch('/usuarios/:id',                 adminController.atualizarUsuario)
router.get('/stats',                          adminController.stats)

export default router
