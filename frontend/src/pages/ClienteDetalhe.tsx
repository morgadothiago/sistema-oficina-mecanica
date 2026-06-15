import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import PageHeader from '../components/features/PageHeader'
import StatusBadge from '../components/features/StatusBadge'

export default function ClienteDetalhe() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [aba, setAba] = useState<'dados' | 'veiculos' | 'historico'>('dados')

  const { data: cliente, isLoading } = useQuery({
    queryKey: ['cliente', id],
    queryFn: () => api.get(`/clientes/${id}`).then(r => r.data),
  })

  if (isLoading) return <div className="flex items-center justify-center h-48 text-muted-foreground">Carregando...</div>
  if (!cliente) return <div className="text-center py-16 text-muted-foreground">Cliente não encontrado</div>

  const todasOrdens = cliente.veiculos?.flatMap((v: any) => v.ordens?.map((os: any) => ({ ...os, veiculo: v })) ?? []) ?? []

  return (
    <div>
      <PageHeader
        titulo={cliente.nome}
        breadcrumb={['Clientes', cliente.nome]}
        acao={
          <button onClick={() => navigate('/clientes')} className="px-4 py-2 border rounded-md text-sm hover:bg-slate-50">
            ← Voltar
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b">
        {(['dados', 'veiculos', 'historico'] as const).map(t => (
          <button key={t} onClick={() => setAba(t)} className={`px-4 py-2 text-sm capitalize -mb-px border-b-2 transition-colors ${aba === t ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            {t === 'veiculos' ? `Veículos (${cliente.veiculos?.length ?? 0})` : t === 'historico' ? `Histórico OS (${todasOrdens.length})` : 'Dados'}
          </button>
        ))}
      </div>

      {aba === 'dados' && (
        <div className="rounded-lg border bg-card p-6 max-w-md space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><p className="text-xs text-muted-foreground">Nome</p><p className="font-medium mt-1">{cliente.nome}</p></div>
            <div><p className="text-xs text-muted-foreground">Telefone</p><p className="font-medium mt-1">{cliente.telefone}</p></div>
            <div><p className="text-xs text-muted-foreground">Email</p><p className="font-medium mt-1">{cliente.email ?? '—'}</p></div>
            <div><p className="text-xs text-muted-foreground">CPF</p><p className="font-medium mt-1">{cliente.cpf ?? '—'}</p></div>
            {cliente.endereco && <div className="col-span-2"><p className="text-xs text-muted-foreground">Endereço</p><p className="font-medium mt-1">{cliente.endereco}</p></div>}
          </div>
        </div>
      )}

      {aba === 'veiculos' && (
        <div>
          {!cliente.veiculos?.length ? (
            <div className="text-center py-12 text-muted-foreground rounded-lg border bg-card">Nenhum veículo cadastrado</div>
          ) : (
            <div className="rounded-lg border bg-card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Placa</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Veículo</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Ano</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">KM</th>
                  </tr>
                </thead>
                <tbody>
                  {cliente.veiculos.map((v: any) => (
                    <tr key={v.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-3 font-mono font-semibold">{v.placa}</td>
                      <td className="px-4 py-3">{v.marca} {v.modelo}{v.cor ? ` · ${v.cor}` : ''}</td>
                      <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{v.ano}</td>
                      <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{v.km ? `${v.km.toLocaleString()} km` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {aba === 'historico' && (
        <div>
          {!todasOrdens.length ? (
            <div className="text-center py-12 text-muted-foreground rounded-lg border bg-card">Nenhuma OS registrada</div>
          ) : (
            <div className="rounded-lg border bg-card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Nº</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Veículo</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground hidden sm:table-cell">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {todasOrdens.map((os: any) => (
                    <tr key={os.id} className="border-b last:border-0 hover:bg-muted/30 cursor-pointer" onClick={() => navigate(`/ordens/${os.id}`)}>
                      <td className="px-4 py-3 font-medium text-blue-600">OS-{String(os.numero).padStart(4, '0')}</td>
                      <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{os.veiculo.marca} {os.veiculo.modelo} ({os.veiculo.placa})</td>
                      <td className="px-4 py-3"><StatusBadge status={os.status} /></td>
                      <td className="px-4 py-3 text-right hidden sm:table-cell text-muted-foreground">{new Date(os.dataEntrada).toLocaleDateString('pt-BR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
