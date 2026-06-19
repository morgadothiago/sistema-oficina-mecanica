import { api } from '../../services/api'
import { Orcamento, CriarOrcamentoInput, OrcamentoFiltros } from './types'

export const orcamentosApi = {
  listar: (filtros?: OrcamentoFiltros) =>
    api.get<Orcamento[]>('/orcamentos', { params: filtros }).then(r => r.data),

  getById: (id: string) =>
    api.get<Orcamento>(`/orcamentos/${id}`).then(r => r.data),

  criar: (data: CriarOrcamentoInput) =>
    api.post<Orcamento>('/orcamentos', data).then(r => r.data),

  atualizar: (id: string, data: Partial<CriarOrcamentoInput>) =>
    api.patch<Orcamento>(`/orcamentos/${id}`, data).then(r => r.data),

  atualizarStatus: (id: string, status: string) =>
    api.patch<Orcamento>(`/orcamentos/${id}/status`, { status }).then(r => r.data),

  converterEmOS: (id: string, kmEntrada?: number) =>
    api.post(`/orcamentos/${id}/converter`, { kmEntrada }).then(r => r.data),

  excluir: (id: string) =>
    api.delete(`/orcamentos/${id}`),
}
