import { z } from 'zod'

export const criarClienteDTO = z.object({
  nome: z.string().min(2),
  telefone: z.string().min(8),
  email: z.string().email().optional().or(z.literal('')),
  cpf: z.string().optional(),
  endereco: z.string().optional(),
})

export const atualizarClienteDTO = criarClienteDTO.partial()
