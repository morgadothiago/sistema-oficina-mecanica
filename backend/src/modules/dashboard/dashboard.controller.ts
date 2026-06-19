import { Request, Response, NextFunction } from 'express'
import { dashboardService } from './dashboard.service'
import { tenantFilter } from '../../lib/tenantFilter'

export const dashboardController = {
  async get(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await dashboardService.get(tenantFilter(req)))
    } catch (e) { next(e) }
  },
}
