export type StatusOS = 'aberta' | 'em_andamento' | 'concluida' | 'entregue' | 'cancelada'

export interface ItemOS {
  id: string
  tipo: 'servico' | 'peca'
  descricao: string
  quantidade: number
  precoUnitario: number
  pecaId?: string
}

export interface Pagamento {
  id: string
  status: 'pendente' | 'parcial' | 'pago'
  valorTotal: number
  valorPago: number
  formaPagamento?: string
  dataPagamento?: string
  observacoes?: string
}

export interface OrdemServico {
  id: string
  numero: number
  numeroFormatado: string
  status: StatusOS
  veiculoId: string
  veiculo: {
    id: string
    placa: string
    marca: string
    modelo: string
    ano: number
    km?: number
    cliente: { id: string; nome: string; telefone: string }
  }
  descricaoProblema: string
  observacoes?: string
  kmEntrada?: number
  prazoEstimado?: string
  checklistEntrada?: Record<string, unknown>
  dataEntrada: string
  dataConclusao?: string
  itens: ItemOS[]
  pagamento?: Pagamento
  valorTotal: number
}

export interface CriarOrdemInput {
  veiculoId: string
  descricaoProblema: string
  observacoes?: string
  kmEntrada?: number
  prazoEstimado?: string
  checklistEntrada?: Record<string, unknown>
  itens?: Omit<ItemOS, 'id'>[]
}

export interface OrdemFiltros {
  status?: string
  clienteId?: string
  veiculoId?: string
}
