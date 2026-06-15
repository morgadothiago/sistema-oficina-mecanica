import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { listarClientes, getCliente, criarCliente, atualizarCliente, excluirCliente } from '../controllers/clientesController'

const router = Router()
router.use(autenticar)
router.get('/', listarClientes)
router.get('/:id', getCliente)
router.post('/', criarCliente)
router.put('/:id', atualizarCliente)
router.delete('/:id', excluirCliente)
export default router
