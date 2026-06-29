export type StatusOrcamento = 'rascunho' | 'enviado' | 'aprovado' | 'recusado' | 'expirado' | 'convertido'

export interface ItemOrcamento {
  id: string
  tipo: 'servico' | 'peca'
  descricao: string
  quantidade: number
  precoUnitario: number
}

export interface Orcamento {
  id: string
  numero: number
  numeroFormatado: string
  status: StatusOrcamento
  veiculoId: string
  veiculo: {
    id: string
    placa: string
    marca: string
    modelo: string
    cliente: { id: string; nome: string; telefone: string }
  }
  descricao: string
  observacoes?: string
  validoAte?: string
  itens: ItemOrcamento[]
  valorTotal: number
  criadoEm: string
}

export interface CriarOrcamentoInput {
  veiculoId: string
  descricao: string
  observacoes?: string
  validoAte?: string
  itens?: Omit<ItemOrcamento, 'id'>[]
}

export interface OrcamentoFiltros {
  status?: string
  veiculoId?: string
}
