import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { requireTenant } from '../middlewares/requireTenant'
import { getDashboard } from '../controllers/dashboardController'

const router = Router()
router.get('/', autenticar, requireTenant, getDashboard)
export default router
