import { Router } from 'express'
import { autenticar } from '../../middlewares/autenticar'
import { requireTenant } from '../../middlewares/requireTenant'
import { dashboardController } from './dashboard.controller'

const router = Router()
router.use(autenticar)
router.use(requireTenant)

router.get('/', dashboardController.get)

export default router
