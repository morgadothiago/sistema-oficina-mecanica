import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { requireTenant } from '../middlewares/requireTenant'
import { somenteAdmin } from '../middlewares/somenteAdmin'
import { setupOficina, getMinhaOficina, atualizarOficina, atualizarBranding } from '../controllers/oficinasController'

const router = Router()
router.use(autenticar)

// No requireTenant here — used by users who don't have an oficina yet
router.post('/setup', setupOficina)

router.get('/me', requireTenant, getMinhaOficina)
router.patch('/me', requireTenant, somenteAdmin, atualizarOficina)
router.patch('/me/branding', requireTenant, somenteAdmin, atualizarBranding)

export default router
