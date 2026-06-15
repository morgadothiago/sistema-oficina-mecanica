import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import PageHeader from '../components/features/PageHeader'
import StatusBadge from '../components/features/StatusBadge'

const FORMA_LABEL: Record<string, string> = {
  dinheiro: 'Dinheiro', cartao_credito: 'Cartão Crédito',
  cartao_debito: 'Cartão Débito', pix: 'PIX', outro: 'Outro',
}

interface Pagamento {
  id: string
  status: string
  valorTotal: number
  valorPago: number
  formaPagamento?: string
  dataPagamento?: string
  criadoEm: string
  ordem: { numeroFormatado?: string; numero: number; veiculo: { cliente: { nome: string } } }
}

interface Resumo {
  receitaTotal: number
  receitaPaga: number
  receitaPendente: number
  totalPagamentos: number
}

function moeda(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function Financeiro() {
  const { data: resumo } = useQuery<Resumo>({
    queryKey: ['financeiro-resumo'],
    queryFn: () => api.get('/financeiro/resumo').then(r => r.data),
  })

  const { data: pagamentos = [], isLoading } = useQuery<Pagamento[]>({
    queryKey: ['pagamentos'],
    queryFn: () => api.get('/financeiro/pagamentos').then(r => r.data),
  })

  return (
    <div>
      <PageHeader titulo="Financeiro" />

      {/* Cards resumo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-lg border bg-card p-5">
          <p className="text-xs text-muted-foreground">Total Faturado</p>
          <p className="text-2xl font-bold mt-1">{moeda(resumo?.receitaTotal ?? 0)}</p>
        </div>
        <div className="rounded-lg border bg-card p-5">
          <p className="text-xs text-muted-foreground">Recebido</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{moeda(resumo?.receitaPaga ?? 0)}</p>
        </div>
        <div className="rounded-lg border bg-card p-5">
          <p className="text-xs text-muted-foreground">Pendente</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{moeda(resumo?.receitaPendente ?? 0)}</p>
        </div>
        <div className="rounded-lg border bg-card p-5">
          <p className="text-xs text-muted-foreground">Total Pagamentos</p>
          <p className="text-2xl font-bold mt-1">{resumo?.totalPagamentos ?? 0}</p>
        </div>
      </div>

      {/* Tabela pagamentos */}
      <div className="rounded-lg border bg-card">
        <div className="px-6 py-4 border-b">
          <h2 className="font-semibold">Pagamentos</h2>
        </div>
        {isLoading ? (
          <div className="p-6 space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 bg-muted animate-pulse rounded" />)}</div>
        ) : !pagamentos.length ? (
          <div className="text-center py-12 text-muted-foreground">Nenhum pagamento registrado</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">OS</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Cliente</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Total</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground hidden sm:table-cell">Pago</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">Forma</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground hidden lg:table-cell">Data</th>
                </tr>
              </thead>
              <tbody>
                {pagamentos.map(p => (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-blue-600">
                      OS-{String(p.ordem.numero).padStart(4, '0')}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">{p.ordem.veiculo.cliente.nome}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                    <td className="px-4 py-3 text-right font-medium">{moeda(p.valorTotal)}</td>
                    <td className="px-4 py-3 text-right hidden sm:table-cell text-green-700">{moeda(p.valorPago)}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{p.formaPagamento ? FORMA_LABEL[p.formaPagamento] : '—'}</td>
                    <td className="px-4 py-3 text-right hidden lg:table-cell text-muted-foreground">
                      {p.dataPagamento ? new Date(p.dataPagamento).toLocaleDateString('pt-BR') : '—'}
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
