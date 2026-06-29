export interface DashboardCards {
  totalOS: number
  osAbertas: number
  osEmAndamento: number
  osConcluidas: number
  receitaTotal: number
  receitaPendente: number
}

export interface GraficoItem {
  status: string
  quantidade: number
  cor: string
}

export interface FaturamentoMensal {
  mes: string
  valor: number
}

export interface OSRecente {
  id: string
  numero: string
  status: string
  cliente: string
  veiculo: string
  valorTotal: number
  dataEntrada: string
}

export interface DashboardData {
  cards: DashboardCards
  grafico: GraficoItem[]
  faturamentoMensal: FaturamentoMensal[]
  osRecentes: OSRecente[]
}
