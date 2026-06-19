import { z } from 'zod'

export const criarOficinaDTO = z.object({
  nome: z.string().min(2),
  cnpj: z.string().optional(),
  telefone: z.string().optional(),
  endereco: z.string().optional(),
})

export const atualizarOficinaDTO = z.object({
  nome: z.string().min(2).optional(),
  cnpj: z.string().optional(),
  telefone: z.string().optional(),
  endereco: z.string().optional(),
  ativa: z.boolean().optional(),
})

export const ativarPlanoDTO = z.object({
  plano: z.enum(['starter', 'profissional', 'empresarial']),
})

export const atualizarUsuarioDTO = z.object({
  papel: z.enum(['super_admin', 'admin', 'atendente']).optional(),
  oficinaId: z.string().uuid().nullable().optional(),
  nome: z.string().min(2).optional(),
})
