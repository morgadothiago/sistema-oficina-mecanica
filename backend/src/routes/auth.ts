import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { prisma } from '../lib/prisma'

const router = Router()
router.use(autenticar)

router.get('/me', async (req, res) => {
  const perfil = await prisma.perfil.findUnique({
    where: { id: req.usuarioId },
    select: { id: true, nome: true, papel: true },
  })
  if (!perfil) return res.status(404).json({ error: 'Perfil não encontrado' })
  return res.json(perfil)
})

export default router
