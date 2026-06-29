export type StatusOrcamento = 'rascunho' | 'enviado' | 'aprovado' | 'recusado' | 'expirado' | 'convertido'

export const STATUS_FLUXO: Record<StatusOrcamento, StatusOrcamento[]> = {
  rascunho:   ['enviado', 'recusado'],
  enviado:    ['aprovado', 'recusado', 'expirado'],
  aprovado:   ['convertido'],
  recusado:   [],
  expirado:   [],
  convertido: [],
}

export interface ItemOrcamentoInput {
  tipo: 'servico' | 'peca'
  descricao: string
  quantidade: number
  precoUnitario: number
}

export interface CriarOrcamentoInput {
  veiculoId: string
  descricao: string
  observacoes?: string
  validoAte?: string
  itens?: ItemOrcamentoInput[]
}

export interface AtualizarOrcamentoInput {
  descricao?: string
  observacoes?: string
  validoAte?: string
}

export interface ConverterEmOSInput {
  kmEntrada?: number
}

export interface OrcamentoFiltros {
  status?: string
  veiculoId?: string
}
