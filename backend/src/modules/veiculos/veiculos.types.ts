export interface CriarVeiculoInput {
  placa: string
  marca: string
  modelo: string
  ano: number
  cor?: string
  km?: number
  clienteId: string
}

export type AtualizarVeiculoInput = Partial<CriarVeiculoInput>

export interface VeiculoFiltros {
  busca?: string
  clienteId?: string
}
