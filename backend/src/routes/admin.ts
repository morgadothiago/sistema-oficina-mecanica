import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { somenteSupAdmin } from '../middlewares/somenteSupAdmin'
import { listarOficinas, getOficina, criarOficina, atualizarOficina, excluirOficina, listarUsuarios, atualizarUsuario, statsGlobais, ativarPlano } from '../controllers/adminController'

const router = Router()
router.use(autenticar)
router.use(somenteSupAdmin)

router.get('/stats', statsGlobais)
router.get('/oficinas', listarOficinas)
router.post('/oficinas', criarOficina)
router.get('/oficinas/:id', getOficina)
router.patch('/oficinas/:id', atualizarOficina)
router.patch('/oficinas/:id/plano', ativarPlano)
router.delete('/oficinas/:id', excluirOficina)
router.get('/usuarios', listarUsuarios)
router.patch('/usuarios/:id', atualizarUsuario)

export default router
