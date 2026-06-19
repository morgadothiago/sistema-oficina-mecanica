import { Router } from 'express'
import { registroController } from './registro.controller'

const router = Router()

// Público — sem autenticação (usado no fluxo de cadastro)
router.post('/validar-cpf-cnpj', registroController.validarCpfCnpj)

export default router
