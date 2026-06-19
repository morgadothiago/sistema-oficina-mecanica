import { api } from '../../services/api'
import { OrdemServico, CriarOrdemInput, OrdemFiltros, ItemOS } from './types'

export const ordensApi = {
  listar: (filtros?: OrdemFiltros) =>
    api.get<OrdemServico[]>('/ordens', { params: filtros }).then(r => r.data),

  getById: (id: string) =>
    api.get<OrdemServico>(`/ordens/${id}`).then(r => r.data),

  criar: (data: CriarOrdemInput) =>
    api.post<OrdemServico>('/ordens', data).then(r => r.data),

  atualizar: (id: string, data: Partial<CriarOrdemInput>) =>
    api.patch<OrdemServico>(`/ordens/${id}`, data).then(r => r.data),

  atualizarStatus: (id: string, status: string) =>
    api.patch<OrdemServico>(`/ordens/${id}/status`, { status }).then(r => r.data),

  adicionarItem: (id: string, item: Omit<ItemOS, 'id'>) =>
    api.post<ItemOS>(`/ordens/${id}/itens`, item).then(r => r.data),

  removerItem: (id: string, itemId: string) =>
    api.delete(`/ordens/${id}/itens/${itemId}`),

  criarPagamento: (data: { ordemId: string; valorTotal: number; valorPago: number; formaPagamento?: string; observacoes?: string }) =>
    api.post('/financeiro/pagamentos', data).then(r => r.data),

  atualizarPagamento: (pagamentoId: string, data: { valorPago: number; formaPagamento?: string; observacoes?: string }) =>
    api.patch(`/financeiro/pagamentos/${pagamentoId}`, data).then(r => r.data),
}
