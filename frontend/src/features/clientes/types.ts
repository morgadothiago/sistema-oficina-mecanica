export interface Cliente {
  id: string
  nome: string
  telefone: string
  email?: string
  cpf?: string
  endereco?: string
  criadoEm: string
  veiculos?: Veiculo[]
}

export interface Veiculo {
  id: string
  placa: string
  marca: string
  modelo: string
  ano: number
}

export interface CriarClienteInput {
  nome: string
  telefone: string
  email?: string
  cpf?: string
  endereco?: string
}

export type AtualizarClienteInput = Partial<CriarClienteInput>
