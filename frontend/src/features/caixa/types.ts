export type TipoMovimentacao = 'entrada' | 'saida'
export type FormaPagamento = 'dinheiro' | 'cartao_credito' | 'cartao_debito' | 'pix' | 'outro'

export interface Movimentacao {
  id: string
  tipo: TipoMovimentacao
  descricao: string
  valor: number
  formaPagamento?: FormaPagamento
  dataHora: string
}

export interface Caixa {
  id: string
  status: 'aberto' | 'fechado'
  saldoInicial: number
  saldoFinal?: number
  dataAbertura: string
  dataFechamento?: string
  movimentacoes: Movimentacao[]
  totalEntradas: number
  totalSaidas: number
  saldoAtual: number
}

export interface CriarMovimentacaoInput {
  tipo: TipoMovimentacao
  descricao: string
  valor: number
  formaPagamento?: FormaPagamento
}
