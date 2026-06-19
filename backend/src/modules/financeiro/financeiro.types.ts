export type FormaPagamento = 'dinheiro' | 'cartao_credito' | 'cartao_debito' | 'pix' | 'outro'
export type StatusPagamento = 'pendente' | 'parcial' | 'pago'

export interface CriarPagamentoInput {
  ordemId: string
  valorTotal: number
  valorPago?: number
  formaPagamento?: FormaPagamento
  observacoes?: string
}

export interface AtualizarPagamentoInput {
  valorPago: number
  formaPagamento?: FormaPagamento
  observacoes?: string
}

export interface ResumoFiltros {
  inicio?: string
  fim?: string
}
