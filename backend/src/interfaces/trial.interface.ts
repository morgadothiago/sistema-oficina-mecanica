export type TrialStatus = 'ativo' | 'expirado' | 'convertido'
export type CpfCnpjTipo = 'cpf' | 'cnpj'

export interface ValidarCpfCnpjRequest {
  cpfCnpj: string
}

export interface ValidarCpfCnpjResponse {
  valido: boolean
  tipo?: CpfCnpjTipo
  razaoSocial?: string
  erro?: string
}

export interface TrialInfo {
  status: TrialStatus
  fim: string
  diasRestantes: number
}

export interface PerfilComTrial {
  id: string
  nome: string
  papel: string
  oficinaId: string | null
  trial?: TrialInfo
}

export interface UserMetadata {
  nome?: string
  nomeOficina?: string
  cpfCnpj?: string
  telefone?: string
}
