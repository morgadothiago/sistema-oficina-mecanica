export type StatusOS = 'aberta' | 'em_andamento' | 'concluida' | 'entregue' | 'cancelada'

export const STATUS_FLUXO: Record<StatusOS, StatusOS[]> = {
  aberta:       ['em_andamento', 'cancelada'],
  em_andamento: ['concluida', 'cancelada'],
  concluida:    ['entregue'],
  entregue:     [],
  cancelada:    [],
}

export interface ItemOSInput {
  tipo: 'servico' | 'peca'
  descricao: string
  quantidade: number
  precoUnitario: number
  pecaId?: string
}

export interface CriarOrdemInput {
  veiculoId: string
  descricaoProblema: string
  observacoes?: string
  kmEntrada?: number
  prazoEstimado?: string
  checklistEntrada?: Record<string, unknown>
  itens?: ItemOSInput[]
}

export interface AtualizarOrdemInput {
  descricaoProblema?: string
  observacoes?: string
  kmEntrada?: number
  prazoEstimado?: string
}

export interface OrdemFiltros {
  status?: string
  clienteId?: string
  veiculoId?: string
}
