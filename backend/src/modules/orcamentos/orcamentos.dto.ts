import { z } from 'zod'

export const itemOrcamentoSchema = z.object({
  tipo: z.enum(['servico', 'peca']),
  descricao: z.string().min(1),
  quantidade: z.number().positive(),
  precoUnitario: z.number().positive(),
})

export const criarOrcamentoDTO = z.object({
  veiculoId: z.string().uuid(),
  descricao: z.string().min(5),
  observacoes: z.string().optional(),
  validoAte: z.string().optional(),
  itens: z.array(itemOrcamentoSchema).optional(),
})

export const atualizarOrcamentoDTO = z.object({
  descricao: z.string().min(5).optional(),
  observacoes: z.string().optional(),
  validoAte: z.string().optional(),
})

export const atualizarStatusDTO = z.object({
  status: z.enum(['rascunho', 'enviado', 'aprovado', 'recusado', 'expirado', 'convertido']),
})

export const converterEmOSDTO = z.object({
  kmEntrada: z.number().int().optional(),
})
