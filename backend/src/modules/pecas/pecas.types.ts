export interface CriarPecaInput {
  nome: string
  codigo?: string
  descricao?: string
  quantidadeEstoque?: number
  estoqueMinimo?: number
  precoCusto?: number
  precoVenda?: number
  unidade?: 'un' | 'm' | 'kg' | 'l'
}

export type AtualizarPecaInput = Partial<CriarPecaInput>

export interface AjustarEstoqueInput {
  tipo: 'entrada' | 'saida'
  quantidade: number
}

export interface PecaFiltros {
  busca?: string
}
