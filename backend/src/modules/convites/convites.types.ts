export interface CriarConviteInput {
  email: string
  papel: 'admin' | 'atendente'
}

export interface CriarConviteResponse {
  conviteUrl: string
  token: string
}

export interface ConvitePublicoResponse {
  email: string
  papel: string
  nomeOficina: string
  expiresAt: string
  valido: boolean
}

export interface UsarConviteResponse {
  id: string
  nome: string
  papel: string
  oficinaId: string | null
}

export interface ConviteListItem {
  id: string
  email: string
  papel: string
  usado: boolean
  expiresAt: string
  criadoEm: string
}
