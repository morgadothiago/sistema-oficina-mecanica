import { api } from '../../services/api'
import { Cliente, CriarClienteInput, AtualizarClienteInput } from './types'

export const clientesApi = {
  listar: () =>
    api.get<Cliente[]>('/clientes').then(r => r.data),

  getById: (id: string) =>
    api.get<Cliente>(`/clientes/${id}`).then(r => r.data),

  criar: (data: CriarClienteInput) =>
    api.post<Cliente>('/clientes', data).then(r => r.data),

  atualizar: (id: string, data: AtualizarClienteInput) =>
    api.patch<Cliente>(`/clientes/${id}`, data).then(r => r.data),

  excluir: (id: string) =>
    api.delete(`/clientes/${id}`),
}
