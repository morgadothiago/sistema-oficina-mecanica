import { Router } from 'express'
import { autenticar } from '../middlewares/autenticar'
import { requireTenant } from '../middlewares/requireTenant'
import { listarVeiculos, getVeiculo, criarVeiculo, atualizarVeiculo, excluirVeiculo } from '../controllers/veiculosController'

const router = Router()
router.use(autenticar)
router.use(requireTenant)
router.get('/', listarVeiculos)
router.get('/:id', getVeiculo)
router.post('/', criarVeiculo)
router.put('/:id', atualizarVeiculo)
router.delete('/:id', excluirVeiculo)
export default router
