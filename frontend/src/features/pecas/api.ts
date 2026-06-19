import { api } from '../../services/api'
import { Peca, CriarPecaInput, AtualizarPecaInput, AjustarEstoqueInput } from './types'

export const pecasApi = {
  listar: (busca?: string) =>
    api.get<Peca[]>('/pecas', { params: busca ? { busca } : undefined }).then(r => r.data),

  estoqueBaixo: () =>
    api.get<Peca[]>('/pecas/estoque-baixo').then(r => r.data),

  getById: (id: string) =>
    api.get<Peca>(`/pecas/${id}`).then(r => r.data),

  criar: (data: CriarPecaInput) =>
    api.post<Peca>('/pecas', data).then(r => r.data),

  atualizar: (id: string, data: AtualizarPecaInput) =>
    api.patch<Peca>(`/pecas/${id}`, data).then(r => r.data),

  ajustarEstoque: (id: string, data: AjustarEstoqueInput) =>
    api.patch<Peca>(`/pecas/${id}/estoque`, data).then(r => r.data),

  excluir: (id: string) =>
    api.delete(`/pecas/${id}`),
}
