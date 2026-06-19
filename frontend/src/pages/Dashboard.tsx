import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, CartesianGrid } from 'recharts'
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
  faturamentoMensal: { mes: string; valor: number }[]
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

function SkeletonCard() {
  return <div className="h-24 bg-slate-800/60 border border-slate-700/40 animate-pulse rounded-xl" />
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      <p className="text-white font-bold">{payload[0].value} OS</p>
    </div>
  )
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
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <SkeletonCard /><SkeletonCard />
        </div>
        <div className="h-64 bg-slate-800/60 border border-slate-700/40 animate-pulse rounded-xl" />
      </div>
    )
  }

  const cards = data?.cards

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-black text-white">Dashboard</h1>

      {/* OS cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total de OS"   valor={cards?.totalOS ?? 0}       icon="📋" color="amber"  />
        <StatCard label="OS Abertas"    valor={cards?.osAbertas ?? 0}      icon="🔓" color="blue"   />
        <StatCard label="Em Andamento"  valor={cards?.osEmAndamento ?? 0}  icon="🔧" color="amber"  />
        <StatCard label="Concluídas"    valor={cards?.osConcluidas ?? 0}   icon="✅" color="green"  />
      </div>

      {/* Receita cards */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard label="Receita Total"    valor={formatMoeda(cards?.receitaTotal ?? 0)}    icon="💰" color="green"  />
        <StatCard label="Receita Pendente" valor={formatMoeda(cards?.receitaPendente ?? 0)} icon="⏳" color="red"    />
      </div>

      {/* Gráfico */}
      <div className="rounded-xl border border-slate-700/60 bg-slate-800/60 p-6">
        <h2 className="text-sm font-bold text-white uppercase tracking-wide mb-5">OS por Status</h2>
        {data?.grafico.every((g) => g.quantidade === 0) ? (
          <div className="flex items-center justify-center h-48 text-slate-500 text-sm">
            Nenhuma ordem de serviço ainda
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.grafico} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
              <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Bar dataKey="quantidade" radius={[6, 6, 0, 0]}>
                {data?.grafico.map((entry, index) => (
                  <Cell key={index} fill={entry.cor} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Faturamento mensal */}
      <div className="rounded-xl border border-slate-700/60 bg-slate-800/60 p-6">
        <h2 className="text-sm font-bold text-white uppercase tracking-wide mb-5">Faturamento — Últimos 6 Meses</h2>
        {data?.faturamentoMensal.every(m => m.valor === 0) ? (
          <div className="flex items-center justify-center h-48 text-slate-500 text-sm">
            Nenhum pagamento registrado ainda
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data?.faturamentoMensal} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `R$${v >= 1000 ? (v/1000).toFixed(0)+'k' : v}`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: '#94a3b8', marginBottom: 4 }}
                formatter={(v: number) => [v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), 'Faturado']}
              />
              <Line type="monotone" dataKey="valor" stroke="#f59e0b" strokeWidth={2.5} dot={{ fill: '#f59e0b', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* OS Recentes */}
      <div className="rounded-xl border border-slate-700/60 bg-slate-800/60 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-700/60 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white uppercase tracking-wide">Ordens Recentes</h2>
        </div>
        {!data?.osRecentes.length ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            Nenhuma ordem de serviço cadastrada
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/40">
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Nº</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide hidden md:table-cell">Veículo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wide hidden sm:table-cell">Valor</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wide hidden lg:table-cell">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/40">
                {data?.osRecentes.map((os) => (
                  <tr key={os.id} className="hover:bg-slate-700/20 transition-colors">
                    <td className="px-6 py-4 font-mono text-amber-400 font-semibold text-xs">{os.numero}</td>
                    <td className="px-6 py-4 text-white font-medium">{os.cliente}</td>
                    <td className="px-6 py-4 hidden md:table-cell text-slate-400">{os.veiculo}</td>
                    <td className="px-6 py-4"><StatusBadge status={os.status} /></td>
                    <td className="px-6 py-4 text-right hidden sm:table-cell text-slate-300 font-medium">{formatMoeda(os.valorTotal)}</td>
                    <td className="px-6 py-4 text-right hidden lg:table-cell text-slate-500">{formatData(os.dataEntrada)}</td>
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
