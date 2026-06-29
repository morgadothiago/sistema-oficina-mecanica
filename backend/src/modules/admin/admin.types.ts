export type PlanoTipo = 'trial' | 'starter' | 'profissional' | 'empresarial'
export type PapelUsuario = 'super_admin' | 'admin' | 'atendente'

export const PLANO_MAX_USUARIOS: Record<Exclude<PlanoTipo, 'trial'>, number> = {
  starter: 2,
  profissional: 5,
  empresarial: 999,
}

export interface AtivarPlanoInput {
  plano: Exclude<PlanoTipo, 'trial'>
}

export interface AtualizarUsuarioInput {
  papel?: PapelUsuario
  oficinaId?: string | null
  nome?: string
}

export interface CriarOficinaAdminInput {
  nome: string
  cnpj?: string
  telefone?: string
  endereco?: string
}
