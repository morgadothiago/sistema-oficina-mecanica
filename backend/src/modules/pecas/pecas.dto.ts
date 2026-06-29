import { z } from 'zod'

export const criarPecaDTO = z.object({
  nome: z.string().min(1),
  codigo: z.string().optional(),
  descricao: z.string().optional(),
  quantidadeEstoque: z.number().min(0).default(0),
  estoqueMinimo: z.number().min(0).default(1),
  precoCusto: z.number().min(0).default(0),
  precoVenda: z.number().min(0).default(0),
  unidade: z.enum(['un', 'm', 'kg', 'l']).default('un'),
})

export const atualizarPecaDTO = criarPecaDTO.partial()

export const ajustarEstoqueDTO = z.object({
  tipo: z.enum(['entrada', 'saida']),
  quantidade: z.number().positive(),
})
