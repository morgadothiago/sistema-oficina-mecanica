import { Router, Request, Response, NextFunction } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { criarConvite, getConvite, usarConvite, listarConvites } from '../controllers/convitesController'

const router = Router()

function somenteAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.papel !== 'admin' && req.papel !== 'super_admin') {
    return res.status(403).json({ error: 'Acesso restrito a administradores' })
  }
  return next()
}

// Autenticado + admin — criar e listar convites da oficina (rotas exatas primeiro)
router.post('/', autenticar, somenteAdmin, criarConvite)
router.get('/', autenticar, somenteAdmin, listarConvites)

// Autenticado — aceitar convite por token
router.post('/:token/usar', autenticar, usarConvite)

// Público — verificar convite pelo token
router.get('/:token', getConvite)

export default router
