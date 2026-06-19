export interface CriarClienteInput {
  nome: string
  telefone: string
  email?: string
  cpf?: string
  endereco?: string
}

export type AtualizarClienteInput = Partial<CriarClienteInput>
