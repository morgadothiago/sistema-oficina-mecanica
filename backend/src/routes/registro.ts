import { Router } from 'express'
import { validarCpfCnpj } from '../controllers/registroController'

const router = Router()

router.post('/validar', validarCpfCnpj)

export default router
