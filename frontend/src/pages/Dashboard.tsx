import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { api } from '../services/api'
import StatCard from '../components/features/StatCard'
import StatusBadge from '../components/features/StatusBadge'

interface DashboardData {
  cards: {
    totalOS: number
    osAbertas: number
    osEmAndamento: number
    osConcluidas: number
    receitaTotal: number
    receitaPendente: number
  }
  grafico: { status: string; quantidade: number; cor: string }[]
  osRecentes: {
    id: string
    numero: string
    status: string
    cliente: string
    veiculo: string
    valorTotal: number
    dataEntrada: string
  }[]
}

function formatMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function formatData(data: string) {
  return new Date(data).toLocaleDateString('pt-BR')
}

export default function Dashboard() {
  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/dashboard').then((r) => r.data),
    refetchInterval: 60000,
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
        <div className="h-64 bg-muted animate-pulse rounded-lg" />
      </div>
    )
  }

  const cards = data?.cards

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total de OS" valor={cards?.totalOS ?? 0} icon="📋" />
        <StatCard label="OS Abertas" valor={cards?.osAbertas ?? 0} icon="🔓" />
        <StatCard label="Em Andamento" valor={cards?.osEmAndamento ?? 0} icon="🔧" />
        <StatCard label="Concluídas" valor={cards?.osConcluidas ?? 0} icon="✅" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-2 gap-4">
        <StatCard
          label="Receita Total"
          valor={formatMoeda(cards?.receitaTotal ?? 0)}
          icon="💰"
        />
        <StatCard
          label="Receita Pendente"
          valor={formatMoeda(cards?.receitaPendente ?? 0)}
          icon="⏳"
        />
      </div>

      {/* Gráfico */}
      <div className="rounded-lg border bg-card p-6">
        <h2 className="text-lg font-semibold mb-4">OS por Status</h2>
        {data?.grafico.every((g) => g.quantidade === 0) ? (
          <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
            Nenhuma ordem de serviço ainda
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.grafico} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
              <XAxis dataKey="status" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value: number) => [value, 'Quantidade']}
                contentStyle={{ fontSize: 12 }}
              />
              <Bar dataKey="quantidade" radius={[4, 4, 0, 0]}>
                {data?.grafico.map((entry, index) => (
                  <Cell key={index} fill={entry.cor} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* OS Recentes */}
      <div className="rounded-lg border bg-card">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold">Ordens Recentes</h2>
        </div>
        {!data?.osRecentes.length ? (
          <div className="p-12 text-center text-muted-foreground text-sm">
            Nenhuma ordem de serviço cadastrada
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="px-6 py-3 text-left font-medium text-muted-foreground">Nº</th>
                  <th className="px-6 py-3 text-left font-medium text-muted-foreground">Cliente</th>
                  <th className="px-6 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Veículo</th>
                  <th className="px-6 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-6 py-3 text-right font-medium text-muted-foreground hidden sm:table-cell">Valor</th>
                  <th className="px-6 py-3 text-right font-medium text-muted-foreground hidden lg:table-cell">Data</th>
                </tr>
              </thead>
              <tbody>
                {data?.osRecentes.map((os) => (
                  <tr key={os.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-primary">{os.numero}</td>
                    <td className="px-6 py-4">{os.cliente}</td>
                    <td className="px-6 py-4 hidden md:table-cell text-muted-foreground">{os.veiculo}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={os.status} />
                    </td>
                    <td className="px-6 py-4 text-right hidden sm:table-cell">
                      {formatMoeda(os.valorTotal)}
                    </td>
                    <td className="px-6 py-4 text-right hidden lg:table-cell text-muted-foreground">
                      {formatData(os.dataEntrada)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
