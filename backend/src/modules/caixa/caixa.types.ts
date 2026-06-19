export type FormaPagamento = 'dinheiro' | 'cartao_credito' | 'cartao_debito' | 'pix' | 'outro'
export type TipoMovimentacao = 'entrada' | 'saida'

export interface AbrirCaixaInput {
  saldoInicial?: number
  observacoes?: string
}

export interface FecharCaixaInput {
  observacoes?: string
}

export interface CriarMovimentacaoInput {
  tipo: TipoMovimentacao
  descricao: string
  valor: number
  formaPagamento?: FormaPagamento
  pagamentoOsId?: string
}

export interface ExtratoFiltros {
  inicio?: string
  fim?: string
}
