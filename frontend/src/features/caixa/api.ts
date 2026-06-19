import { api } from '../../services/api'
import { Caixa, CriarMovimentacaoInput } from './types'

export const caixaApi = {
  atual: () =>
    api.get<Caixa | null>('/caixa/atual').then(r => r.data),

  abrir: (saldoInicial?: number, observacoes?: string) =>
    api.post<Caixa>('/caixa/abrir', { saldoInicial, observacoes }).then(r => r.data),

  fechar: (observacoes?: string) =>
    api.post<Caixa>('/caixa/fechar', { observacoes }).then(r => r.data),

  criarMovimentacao: (data: CriarMovimentacaoInput) =>
    api.post('/caixa/movimentacoes', data).then(r => r.data),

  historico: () =>
    api.get('/caixa/historico').then(r => r.data),
}
