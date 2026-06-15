import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import PageHeader from '../components/features/PageHeader'
import StatusBadge from '../components/features/StatusBadge'

const STATUS_TABS = ['todos', 'aberta', 'em_andamento', 'concluida', 'entregue', 'cancelada']
const LABEL_TAB: Record<string, string> = {
  todos: 'Todos', aberta: 'Abertas', em_andamento: 'Em andamento',
  concluida: 'Concluídas', entregue: 'Entregues', cancelada: 'Canceladas',
}

interface OrdemItem {
  id: string
  numeroFormatado: string
  status: string
  valorTotal: number
  dataEntrada: string
  veiculo: { placa: string; marca: string; modelo: string; cliente: { nome: string } }
}

export default function Ordens() {
  const navigate = useNavigate()
  const [statusFiltro, setStatusFiltro] = useState('todos')

  const { data: ordens = [], isLoading } = useQuery<OrdemItem[]>({
    queryKey: ['ordens', statusFiltro],
    queryFn: () => api.get('/ordens', { params: statusFiltro !== 'todos' ? { status: statusFiltro } : {} }).then(r => r.data),
  })

  return (
    <div>
      <PageHeader
        titulo="Ordens de Serviço"
        acao={
          <button onClick={() => navigate('/ordens/nova')} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
            + Nova OS
          </button>
        }
      />

      {/* Tabs de status */}
      <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
        {STATUS_TABS.map(s => (
          <button
            key={s}
            onClick={() => setStatusFiltro(s)}
            className={`px-3 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors ${
              statusFiltro === s
                ? 'bg-blue-600 text-white'
                : 'border hover:bg-slate-50 text-muted-foreground'
            }`}
          >
            {LABEL_TAB[s]}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 bg-muted animate-pulse rounded" />)}</div>
      ) : !ordens.length ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="text-4xl mb-3">📋</div>
          <p>Nenhuma ordem encontrada</p>
          <button onClick={() => navigate('/ordens/nova')} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
            Criar primeira OS
          </button>
        </div>
      ) : (
        <div className="rounded-lg border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Nº</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Cliente</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Veículo</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground hidden sm:table-cell">Valor</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground hidden lg:table-cell">Data</th>
              </tr>
            </thead>
            <tbody>
              {ordens.map((os) => (
                <tr
                  key={os.id}
                  className="border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => navigate(`/ordens/${os.id}`)}
                >
                  <td className="px-4 py-3 font-medium text-blue-600">{os.numeroFormatado}</td>
                  <td className="px-4 py-3">{os.veiculo.cliente.nome}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">
                    {os.veiculo.marca} {os.veiculo.modelo}
                    <span className="ml-1 font-mono text-xs">({os.veiculo.placa})</span>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={os.status} /></td>
                  <td className="px-4 py-3 text-right hidden sm:table-cell">
                    {os.valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td className="px-4 py-3 text-right hidden lg:table-cell text-muted-foreground">
                    {new Date(os.dataEntrada).toLocaleDateString('pt-BR')}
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
