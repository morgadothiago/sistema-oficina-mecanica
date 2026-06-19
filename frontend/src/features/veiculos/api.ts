import { api } from '../../services/api'
import { Veiculo, CriarVeiculoInput, AtualizarVeiculoInput, VeiculoFiltros } from './types'

export const veiculosApi = {
  listar: (filtros?: VeiculoFiltros) =>
    api.get<Veiculo[]>('/veiculos', { params: filtros }).then(r => r.data),

  getById: (id: string) =>
    api.get<Veiculo>(`/veiculos/${id}`).then(r => r.data),

  criar: (data: CriarVeiculoInput) =>
    api.post<Veiculo>('/veiculos', data).then(r => r.data),

  atualizar: (id: string, data: AtualizarVeiculoInput) =>
    api.patch<Veiculo>(`/veiculos/${id}`, data).then(r => r.data),

  excluir: (id: string) =>
    api.delete(`/veiculos/${id}`),
}
