import { z } from 'zod'

export const criarPagamentoDTO = z.object({
  ordemId: z.string().uuid(),
  valorTotal: z.number().positive(),
  valorPago: z.number().min(0).default(0),
  formaPagamento: z.enum(['dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'outro']).optional(),
  observacoes: z.string().optional(),
})

export const atualizarPagamentoDTO = z.object({
  valorPago: z.number().min(0),
  formaPagamento: z.enum(['dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'outro']).optional(),
  observacoes: z.string().optional(),
})
