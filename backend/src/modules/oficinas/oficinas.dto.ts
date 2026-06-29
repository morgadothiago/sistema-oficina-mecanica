import { z } from 'zod'

export const setupOficinaDTO = z.object({
  nome: z.string().min(2),
  nomeUsuario: z.string().min(2),
  cnpj: z.string().optional(),
  telefone: z.string().optional(),
  endereco: z.string().optional(),
})

export const atualizarOficinaDTO = z.object({
  nome: z.string().min(2).optional(),
  cnpj: z.string().optional(),
  telefone: z.string().optional(),
  endereco: z.string().optional(),
})

export const atualizarBrandingDTO = z.object({
  corPrimaria: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Cor inválida (use hex: #rrggbb)').optional().nullable(),
  corSecundaria: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Cor inválida (use hex: #rrggbb)').optional().nullable(),
  logoUrl: z.string().url('URL inválida').optional().nullable(),
})
