import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import PageHeader from '../components/features/PageHeader'
import StatusBadge from '../components/features/StatusBadge'

function moeda(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function calcTotal(itens: { quantidade: number; precoUnitario: number }[]) {
  return itens.reduce((acc, i) => acc + i.quantidade * i.precoUnitario, 0)
}

export default function VeiculoDetalhe() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: veiculo, isLoading } = useQuery({
    queryKey: ['veiculo', id],
    queryFn: () => api.get(`/veiculos/${id}`).then(r => r.data),
  })

  const { data: ordens = [] } = useQuery({
    queryKey: ['ordens-veiculo', id],
    queryFn: () => api.get('/ordens', { params: { veiculoId: id } }).then(r => r.data),
    enabled: !!id,
  })

  if (isLoading) return <div className="flex items-center justify-center h-48 text-muted-foreground">Carregando...</div>
  if (!veiculo) return <div className="text-center py-16 text-muted-foreground">Veículo não encontrado</div>

  const totalGasto = ordens
    .filter((os: any) => ['concluida', 'entregue'].includes(os.status))
    .reduce((acc: number, os: any) => acc + (os.valorTotal ?? 0), 0)

  return (
    <div>
      <PageHeader
        titulo={`${veiculo.marca} ${veiculo.modelo}`}
        breadcrumb={['Veículos', `${veiculo.placa}`]}
        acao={
          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/ordens/nova?veiculoId=${veiculo.id}&clienteId=${veiculo.cliente?.id}`)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700"
            >
              + Nova OS
            </button>
            <button onClick={() => navigate('/veiculos')} className="px-4 py-2 border rounded-md text-sm hover:bg-slate-50">
              ← Voltar
            </button>
          </div>
        }
      />

      {/* Ficha do veículo */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Placa</p>
          <p className="font-mono font-bold mt-1 text-lg">{veiculo.placa}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Ano / Cor</p>
          <p className="font-medium mt-1">{veiculo.ano}{veiculo.cor ? ` · ${veiculo.cor}` : ''}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">KM Atual</p>
          <p className="font-medium mt-1">{veiculo.km ? `${veiculo.km.toLocaleString()} km` : '—'}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Proprietário</p>
          <button
            onClick={() => navigate(`/clientes/${veiculo.cliente?.id}`)}
            className="font-medium mt-1 text-blue-600 hover:underline text-left w-full"
          >
            {veiculo.cliente?.nome}
          </button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-2xl font-bold text-blue-600">{ordens.length}</p>
          <p className="text-xs text-muted-foreground mt-1">Total de OS</p>
        </div>
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-2xl font-bold text-green-600">{ordens.filter((o: any) => ['concluida', 'entregue'].includes(o.status)).length}</p>
          <p className="text-xs text-muted-foreground mt-1">Concluídas</p>
        </div>
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-2xl font-bold text-slate-700">{moeda(totalGasto)}</p>
          <p className="text-xs text-muted-foreground mt-1">Total investido</p>
        </div>
      </div>

      {/* Timeline de manutenção */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <h2 className="font-semibold">Histórico de Manutenção</h2>
          <span className="text-sm text-muted-foreground">{ordens.length} registro(s)</span>
        </div>

        {!ordens.length ? (
          <div className="text-center py-12 text-muted-foreground">
            <div className="text-3xl mb-2">🔧</div>
            <p>Nenhuma OS registrada para este veículo</p>
            <button
              onClick={() => navigate(`/ordens/nova`)}
              className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700"
            >
              Criar primeira OS
            </button>
          </div>
        ) : (
          <div className="divide-y">
            {(ordens as any[]).map((os, idx) => {
              const total = os.valorTotal ?? 0
              const isFirst = idx === 0

              return (
                <div
                  key={os.id}
                  onClick={() => navigate(`/ordens/${os.id}`)}
                  className="flex items-start gap-4 px-6 py-4 hover:bg-muted/30 cursor-pointer transition-colors"
                >
                  {/* Timeline dot */}
                  <div className="flex flex-col items-center shrink-0 mt-1">
                    <div className={`w-3 h-3 rounded-full border-2 ${isFirst ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-300'}`} />
                    {idx < ordens.length - 1 && <div className="w-px h-full min-h-[32px] bg-slate-200 mt-1" />}
                  </div>

                  {/* Conteúdo */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-blue-600 text-sm">OS-{String(os.numero).padStart(4, '0')}</span>
                      <StatusBadge status={os.status} />
                      {os.kmEntrada && (
                        <span className="text-xs text-muted-foreground">{os.kmEntrada.toLocaleString()} km</span>
                      )}
                    </div>
                    <p className="text-sm mt-1 text-slate-700 line-clamp-2">{os.descricaoProblema}</p>
                    {os.itens?.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {os.itens.slice(0, 3).map((item: any) => (
                          <span key={item.id} className="px-1.5 py-0.5 rounded text-xs bg-slate-100 text-slate-600">
                            {item.descricao}
                          </span>
                        ))}
                        {os.itens.length > 3 && (
                          <span className="px-1.5 py-0.5 rounded text-xs bg-slate-100 text-slate-400">
                            +{os.itens.length - 3} mais
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Data + valor */}
                  <div className="shrink-0 text-right">
                    <p className="text-xs text-muted-foreground">{new Date(os.dataEntrada).toLocaleDateString('pt-BR')}</p>
                    {total > 0 && <p className="font-semibold text-sm mt-1">{moeda(total)}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
