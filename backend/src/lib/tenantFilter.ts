import { Request } from 'express'

export function tenantFilter(req: Request) {
  return { oficinaId: req.oficinaId! }
}
