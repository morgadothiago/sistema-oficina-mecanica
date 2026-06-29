import { z } from 'zod'

export const criarVeiculoDTO = z.object({
  placa: z.string().min(7).max(8),
  marca: z.string().min(1),
  modelo: z.string().min(1),
  ano: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  cor: z.string().optional(),
  km: z.number().int().optional(),
  clienteId: z.string().uuid(),
})

export const atualizarVeiculoDTO = criarVeiculoDTO.partial()
