import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import PageHeader from '../components/features/PageHeader'
import SearchInput from '../components/features/SearchInput'

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  rascunho:  { label: 'Rascunho',  className: 'bg-slate-100 text-slate-600' },
  enviado:   { label: 'Enviado',   className: 'bg-blue-100 text-blue-700' },
  aprovado:  { label: 'Aprovado',  className: 'bg-green-100 text-green-700' },
  recusado:  { label: 'Recusado',  className: 'bg-red-100 text-red-700' },
  expirado:  { label: 'Expirado',  className: 'bg-orange-100 text-orange-700' },
  convertido: { label: 'Convertido em OS', className: 'bg-purple-100 text-purple-700' },
}

function StatusBadgeOrc({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, className: 'bg-slate-100 text-slate-600' }
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cfg.className}`}>{cfg.label}</span>
}

function moeda(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function Orcamentos() {
  const navigate = useNavigate()
  const [busca, setBusca] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('')

  const { data: orcamentos = [], isLoading } = useQuery({
    queryKey: ['orcamentos', filtroStatus],
    queryFn: () => api.get('/orcamentos', { params: filtroStatus ? { status: filtroStatus } : {} }).then(r => r.data),
  })

  const filtrados = busca
    ? orcamentos.filter((o: any) =>
        o.veiculo?.cliente?.nome?.toLowerCase().includes(busca.toLowerCase()) ||
        o.veiculo?.placa?.toLowerCase().includes(busca.toLowerCase()) ||
        o.numeroFormatado?.toLowerCase().includes(busca.toLowerCase())
      )
    : orcamentos

  return (
    <div>
      <PageHeader
        titulo="Orçamentos"
        acao={
          <button onClick={() => navigate('/orcamentos/novo')} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
            + Novo Orçamento
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="max-w-sm flex-1">
          <SearchInput placeholder="Buscar por cliente, placa ou número..." onBusca={setBusca} />
        </div>
        <select
          value={filtroStatus}
          onChange={e => setFiltroStatus(e.target.value)}
          className="px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos os status</option>
          {Object.entries(STATUS_CONFIG).map(([v, c]) => (
            <option key={v} value={v}>{c.label}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-muted animate-pulse rounded" />)}</div>
      ) : !filtrados.length ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="text-4xl mb-3">📄</div>
          <p>Nenhum orçamento encontrado</p>
          <button onClick={() => navigate('/orcamentos/novo')} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
            Criar primeiro orçamento
          </button>
        </div>
      ) : (
        <div className="rounded-lg border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Nº</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Cliente / Veículo</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Status</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground hidden sm:table-cell">Total</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground hidden lg:table-cell">Criado em</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((o: any) => (
                <tr
                  key={o.id}
                  onClick={() => navigate(`/orcamentos/${o.id}`)}
                  className="border-b last:border-0 hover:bg-muted/30 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-blue-600">{o.numeroFormatado}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{o.veiculo?.cliente?.nome}</div>
                    <div className="text-xs text-muted-foreground font-mono">{o.veiculo?.placa} · {o.veiculo?.marca} {o.veiculo?.modelo}</div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <StatusBadgeOrc status={o.status} />
                  </td>
                  <td className="px-4 py-3 text-right hidden sm:table-cell font-medium">
                    {moeda(o.valorTotal)}
                  </td>
                  <td className="px-4 py-3 text-right hidden lg:table-cell text-muted-foreground">
                    {new Date(o.criadoEm).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
