import { z } from 'zod'

export const abrirCaixaDTO = z.object({
  saldoInicial: z.number().min(0).default(0),
  observacoes: z.string().optional(),
})

export const fecharCaixaDTO = z.object({
  observacoes: z.string().optional(),
})

export const criarMovimentacaoDTO = z.object({
  tipo: z.enum(['entrada', 'saida']),
  descricao: z.string().min(1, 'Descrição obrigatória'),
  valor: z.number().positive('Valor deve ser positivo'),
  formaPagamento: z.enum(['dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'outro']).optional(),
  pagamentoOsId: z.string().uuid().optional(),
})
