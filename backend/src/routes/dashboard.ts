import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { getDashboard } from '../controllers/dashboardController'

const router = Router()

router.get('/', autenticar, getDashboard)

export default router
