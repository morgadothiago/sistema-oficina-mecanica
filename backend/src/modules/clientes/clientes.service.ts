import { AppError } from '../../shared/errors/AppError'
import { CriarClienteInput, AtualizarClienteInput } from './clientes.types'
import { clientesRepository } from './clientes.repository'

export const clientesService = {
  async listar(tenant: Record<string, unknown>) {
    return clientesRepository.listar(tenant)
  },

  async getById(id: string, tenant: Record<string, unknown>) {
    const cliente = await clientesRepository.findById(id, tenant)
    if (!cliente) throw new AppError('Cliente não encontrado', 404)
    return cliente
  },

  async criar(input: CriarClienteInput, tenant: Record<string, unknown>) {
    return clientesRepository.criar({ ...input, ...tenant })
  },

  async atualizar(id: string, input: AtualizarClienteInput, tenant: Record<string, unknown>) {
    const existing = await clientesRepository.findById(id, tenant)
    if (!existing) throw new AppError('Cliente não encontrado', 404)
    return clientesRepository.atualizar(id, input as Record<string, unknown>)
  },

  async excluir(id: string, tenant: Record<string, unknown>) {
    const existing = await clientesRepository.findById(id, tenant)
    if (!existing) throw new AppError('Cliente não encontrado', 404)
    const totalOrdens = await clientesRepository.countOrdens(id)
    if (totalOrdens > 0) throw new AppError('Cliente possui ordens de serviço e não pode ser excluído', 400)
    return clientesRepository.excluir(id)
  },
}
