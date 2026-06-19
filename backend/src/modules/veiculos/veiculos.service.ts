import { AppError } from '../../shared/errors/AppError'
import { CriarVeiculoInput, AtualizarVeiculoInput, VeiculoFiltros } from './veiculos.types'
import { veiculosRepository } from './veiculos.repository'

export const veiculosService = {
  async listar(tenant: Record<string, unknown>, filtros: VeiculoFiltros) {
    const where: Record<string, unknown> = { ...tenant }
    if (filtros.busca) {
      where.OR = [
        { placa: { contains: filtros.busca.toUpperCase() } },
        { marca: { contains: filtros.busca, mode: 'insensitive' } },
        { modelo: { contains: filtros.busca, mode: 'insensitive' } },
      ]
    }
    if (filtros.clienteId) where.clienteId = filtros.clienteId
    return veiculosRepository.listar(where)
  },

  async getById(id: string, tenant: Record<string, unknown>) {
    const veiculo = await veiculosRepository.findById(id, tenant)
    if (!veiculo) throw new AppError('Veículo não encontrado', 404)
    return veiculo
  },

  async criar(input: CriarVeiculoInput, tenant: Record<string, unknown>) {
    return veiculosRepository.criar({
      ...input,
      placa: input.placa.toUpperCase(),
      ...tenant,
    })
  },

  async atualizar(id: string, input: AtualizarVeiculoInput, tenant: Record<string, unknown>) {
    const existing = await veiculosRepository.findSimple(id, tenant)
    if (!existing) throw new AppError('Veículo não encontrado', 404)
    const data: Record<string, unknown> = { ...input }
    if (typeof data.placa === 'string') data.placa = (data.placa as string).toUpperCase()
    return veiculosRepository.atualizar(id, data)
  },

  async excluir(id: string, tenant: Record<string, unknown>) {
    const existing = await veiculosRepository.findSimple(id, tenant)
    if (!existing) throw new AppError('Veículo não encontrado', 404)
    return veiculosRepository.excluir(id)
  },
}
