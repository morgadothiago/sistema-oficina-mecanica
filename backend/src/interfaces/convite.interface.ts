export type PlanoTipo = 'trial' | 'starter' | 'profissional' | 'empresarial'
export type PapelConvite = 'admin' | 'atendente'

// ---- Request / Response shapes ----

export interface CriarConviteRequest {
  email: string
  papel: PapelConvite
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

// ---- Admin plano ----

export interface AtivarPlanoRequest {
  plano: Exclude<PlanoTipo, 'trial'>
}

export interface AtivarPlanoResponse {
  id: string
  nome: string
  plano: string
  maxUsuarios: number
}

// ---- Mapa plano → maxUsuarios ----

export const PLANO_MAX_USUARIOS: Record<Exclude<PlanoTipo, 'trial'>, number> = {
  starter: 2,
  profissional: 5,
  empresarial: 999,
}
