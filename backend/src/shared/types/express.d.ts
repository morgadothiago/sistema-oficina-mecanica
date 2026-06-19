import 'express'

declare module 'express' {
  interface Request {
    user?: {
      id: string
      papel: string
      oficinaId?: string
    }
  }
}
