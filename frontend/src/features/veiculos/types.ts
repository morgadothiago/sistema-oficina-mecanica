export interface Veiculo {
  id: string
  placa: string
  marca: string
  modelo: string
  ano: number
  cor?: string
  km?: number
  clienteId: string
  cliente: { id: string; nome: string; telefone: string }
  criadoEm: string
  _count?: { ordens: number }
  ordens?: OrdemResumo[]
}

export interface OrdemResumo {
  id: string
  numero: number
  status: string
  dataEntrada: string
  dataConclusao?: string
}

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
