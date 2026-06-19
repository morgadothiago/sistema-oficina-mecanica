import { z } from 'zod'

export const itemOSSchema = z.object({
  tipo: z.enum(['servico', 'peca']),
  descricao: z.string().min(1),
  quantidade: z.number().positive(),
  precoUnitario: z.number().positive(),
  pecaId: z.string().uuid().optional().or(z.literal('')).transform(v => v === '' ? undefined : v),
})

export const checklistSchema = z.object({
  combustivel: z.string().optional(),
  riscos: z.boolean().optional(),
  amassados: z.boolean().optional(),
  vidros: z.boolean().optional(),
  pneus: z.boolean().optional(),
  estepe: z.boolean().optional(),
  objetosInterior: z.boolean().optional(),
  documentos: z.boolean().optional(),
  observacoesChecklist: z.string().optional(),
}).optional()

export const criarOrdemDTO = z.object({
  veiculoId: z.string().uuid(),
  descricaoProblema: z.string().min(5),
  observacoes: z.string().optional(),
  kmEntrada: z.coerce.number().int().optional(),
  prazoEstimado: z.string().optional(),
  checklistEntrada: checklistSchema,
  itens: z.array(itemOSSchema).optional(),
})

export const atualizarOrdemDTO = z.object({
  descricaoProblema: z.string().min(5).optional(),
  observacoes: z.string().optional(),
  kmEntrada: z.coerce.number().int().optional(),
  prazoEstimado: z.string().optional(),
})

export const atualizarStatusDTO = z.object({
  status: z.enum(['aberta', 'em_andamento', 'concluida', 'entregue', 'cancelada']),
})

export const adicionarItemDTO = itemOSSchema
