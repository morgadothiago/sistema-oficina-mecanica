import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { api } from '../services/api'
import StatusBadge from '../components/features/StatusBadge'
import PageHeader from '../components/features/PageHeader'

const STATUS_PROXIMOS: Record<string, string[]> = {
  aberta: ['em_andamento', 'cancelada'],
  em_andamento: ['concluida', 'cancelada'],
  concluida: ['entregue'],
  entregue: [],
  cancelada: [],
}
const STATUS_LABELS: Record<string, string> = {
  em_andamento: 'Iniciar Atendimento', concluida: 'Marcar Concluída',
  entregue: 'Marcar Entregue', cancelada: 'Cancelar OS',
}

const itemSchema = z.object({
  tipo: z.enum(['servico', 'peca']),
  descricao: z.string().min(1, 'Descrição obrigatória'),
  quantidade: z.coerce.number().positive('Quantidade deve ser positiva'),
  precoUnitario: z.coerce.number().positive('Valor deve ser positivo'),
  pecaId: z.string().optional(),
})
type ItemForm = z.infer<typeof itemSchema>

const pagamentoSchema = z.object({
  valorTotal: z.coerce.number().positive(),
  valorPago: z.coerce.number().min(0),
  formaPagamento: z.enum(['dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'outro']).optional(),
  observacoes: z.string().optional(),
})
type PagamentoForm = z.infer<typeof pagamentoSchema>

export default function OrdemDetalhe() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [aba, setAba] = useState<'detalhes' | 'itens' | 'pagamento'>('detalhes')
  const [modalItem, setModalItem] = useState(false)

  const { data: os, isLoading } = useQuery({
    queryKey: ['ordem', id],
    queryFn: () => api.get(`/ordens/${id}`).then(r => r.data),
  })

  const { data: pecas = [] } = useQuery({
    queryKey: ['pecas-select'],
    queryFn: () => api.get('/pecas').then(r => r.data),
  })

  const atualizarStatus = useMutation({
    mutationFn: (status: string) => api.patch(`/ordens/${id}/status`, { status }).then(r => r.data),
    onSuccess: () => { toast.success('Status atualizado!'); qc.invalidateQueries({ queryKey: ['ordem', id] }) },
    onError: (e: any) => toast.error(e.response?.data?.error ?? 'Erro ao atualizar status'),
  })

  const adicionarItem = useMutation({
    mutationFn: (data: ItemForm) => api.post(`/ordens/${id}/itens`, data).then(r => r.data),
    onSuccess: () => { toast.success('Item adicionado!'); qc.invalidateQueries({ queryKey: ['ordem', id] }); setModalItem(false) },
    onError: (e: any) => toast.error(e.response?.data?.error ?? 'Erro ao adicionar item'),
  })

  const removerItem = useMutation({
    mutationFn: (itemId: string) => api.delete(`/ordens/${id}/itens/${itemId}`),
    onSuccess: () => { toast.success('Item removido'); qc.invalidateQueries({ queryKey: ['ordem', id] }) },
    onError: () => toast.error('Erro ao remover item'),
  })

  const salvarPagamento = useMutation({
    mutationFn: (data: PagamentoForm) => os.pagamento
      ? api.put(`/financeiro/pagamentos/${os.pagamento.id}`, data).then(r => r.data)
      : api.post('/financeiro/pagamentos', { ...data, ordemId: id }).then(r => r.data),
    onSuccess: () => { toast.success('Pagamento salvo!'); qc.invalidateQueries({ queryKey: ['ordem', id] }) },
    onError: () => toast.error('Erro ao salvar pagamento'),
  })

  const { register: regItem, handleSubmit: hsItem, watch: watchItem, formState: { errors: errItem } } = useForm<ItemForm>({ resolver: zodResolver(itemSchema), defaultValues: { tipo: 'servico' } })
  const { register: regPag, handleSubmit: hsPag, reset: resetPag } = useForm<PagamentoForm>({
    resolver: zodResolver(pagamentoSchema),
    defaultValues: { valorTotal: 0, valorPago: 0 },
  })

  useEffect(() => {
    if (!os) return
    resetPag(
      os.pagamento
        ? { valorTotal: os.pagamento.valorTotal, valorPago: os.pagamento.valorPago, formaPagamento: os.pagamento.formaPagamento, observacoes: os.pagamento.observacoes ?? '' }
        : { valorTotal: os.valorTotal, valorPago: 0 }
    )
  }, [os, resetPag])

  const tipoItem = watchItem('tipo')

  if (isLoading) return <div className="flex items-center justify-center h-48 text-muted-foreground">Carregando...</div>
  if (!os) return <div className="text-center py-16 text-muted-foreground">OS não encontrada</div>

  const proximos = STATUS_PROXIMOS[os.status] ?? []

  return (
    <div>
      <PageHeader
        titulo={os.numeroFormatado}
        breadcrumb={['Ordens', os.numeroFormatado]}
        acao={
          <div className="flex items-center gap-2">
            <StatusBadge status={os.status} />
            {proximos.map(s => (
              <button
                key={s}
                onClick={() => atualizarStatus.mutate(s)}
                disabled={atualizarStatus.isPending}
                className={`px-3 py-1.5 rounded-md text-xs font-medium ${s === 'cancelada' ? 'border border-red-200 text-red-600 hover:bg-red-50' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        }
      />

      {/* Info resumo */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Cliente</p>
          <p className="font-medium mt-1">{os.veiculo.cliente.nome}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Veículo</p>
          <p className="font-medium mt-1">{os.veiculo.marca} {os.veiculo.modelo}</p>
          <p className="text-xs text-muted-foreground font-mono">{os.veiculo.placa}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Entrada</p>
          <p className="font-medium mt-1">{new Date(os.dataEntrada).toLocaleDateString('pt-BR')}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="font-medium mt-1">{os.valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b">
        {(['detalhes', 'itens', 'pagamento'] as const).map(t => (
          <button key={t} onClick={() => setAba(t)} className={`px-4 py-2 text-sm capitalize -mb-px border-b-2 transition-colors ${aba === t ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            {t === 'itens' ? `Itens (${os.itens.length})` : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Detalhes */}
      {aba === 'detalhes' && (
        <div className="rounded-lg border bg-card p-6 space-y-4 max-w-2xl">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Descrição do Problema</p>
            <p className="mt-1">{os.descricaoProblema}</p>
          </div>
          {os.observacoes && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">Observações</p>
              <p className="mt-1">{os.observacoes}</p>
            </div>
          )}
          {os.kmEntrada && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">KM na Entrada</p>
              <p className="mt-1">{os.kmEntrada.toLocaleString()} km</p>
            </div>
          )}
          {os.prazoEstimado && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">Prazo Estimado</p>
              <p className="mt-1">{new Date(os.prazoEstimado).toLocaleDateString('pt-BR')}</p>
            </div>
          )}
        </div>
      )}

      {/* Itens */}
      {aba === 'itens' && (
        <div>
          {['aberta', 'em_andamento'].includes(os.status) && (
            <div className="mb-4">
              <button onClick={() => setModalItem(true)} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
                + Adicionar Item
              </button>
            </div>
          )}
          {!os.itens.length ? (
            <div className="text-center py-12 text-muted-foreground rounded-lg border bg-card">Nenhum item adicionado</div>
          ) : (
            <div className="rounded-lg border bg-card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tipo</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Descrição</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Qtd</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Unit.</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Total</th>
                    {['aberta', 'em_andamento'].includes(os.status) && <th className="px-4 py-3" />}
                  </tr>
                </thead>
                <tbody>
                  {os.itens.map((item: any) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs ${item.tipo === 'peca' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                          {item.tipo === 'peca' ? 'Peça' : 'Serviço'}
                        </span>
                      </td>
                      <td className="px-4 py-3">{item.descricao}</td>
                      <td className="px-4 py-3 text-right">{item.quantidade}</td>
                      <td className="px-4 py-3 text-right">{item.precoUnitario.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                      <td className="px-4 py-3 text-right font-medium">{(item.quantidade * item.precoUnitario).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                      {['aberta', 'em_andamento'].includes(os.status) && (
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => { if (confirm('Remover item?')) removerItem.mutate(item.id) }} className="text-xs text-red-600 hover:underline">Remover</button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t bg-muted/30">
                    <td colSpan={4} className="px-4 py-3 text-right font-medium">Total</td>
                    <td className="px-4 py-3 text-right font-bold text-lg">{os.valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    {['aberta', 'em_andamento'].includes(os.status) && <td />}
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Pagamento */}
      {aba === 'pagamento' && (
        <div className="max-w-md">
          {os.pagamento && (
            <div className="mb-4 rounded-lg border bg-card p-4 flex items-center gap-3">
              <StatusBadge status={os.pagamento.status} />
              <span className="text-sm text-muted-foreground">
                Pago: {os.pagamento.valorPago.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} de {os.pagamento.valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
            </div>
          )}
          <form onSubmit={hsPag(d => salvarPagamento.mutate(d))} className="rounded-lg border bg-card p-6 space-y-4">
            <h2 className="font-semibold">{os.pagamento ? 'Atualizar Pagamento' : 'Registrar Pagamento'}</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-700">Valor Total (R$)</label>
                <input {...regPag('valorTotal')} type="number" step="0.01" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Valor Pago (R$)</label>
                <input {...regPag('valorPago')} type="number" step="0.01" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Forma de Pagamento</label>
              <select {...regPag('formaPagamento')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Selecione...</option>
                <option value="dinheiro">Dinheiro</option>
                <option value="cartao_credito">Cartão de Crédito</option>
                <option value="cartao_debito">Cartão de Débito</option>
                <option value="pix">PIX</option>
                <option value="outro">Outro</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Observações</label>
              <textarea {...regPag('observacoes')} rows={2} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            </div>
            <button type="submit" disabled={salvarPagamento.isPending} className="w-full py-2.5 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-50">
              {salvarPagamento.isPending ? 'Salvando...' : 'Salvar Pagamento'}
            </button>
          </form>
        </div>
      )}

      {/* Modal adicionar item */}
      {modalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModalItem(false)} />
          <div className="relative bg-white rounded-lg p-6 w-full max-w-md mx-4 shadow-xl">
            <h2 className="text-lg font-semibold mb-4">Adicionar Item</h2>
            <form onSubmit={hsItem(d => adicionarItem.mutate(d))} className="space-y-3">
              <div>
                <label className="text-sm font-medium text-slate-700">Tipo</label>
                <select {...regItem('tipo')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="servico">Serviço</option>
                  <option value="peca">Peça</option>
                </select>
              </div>
              {tipoItem === 'peca' && (
                <div>
                  <label className="text-sm font-medium text-slate-700">Peça do estoque</label>
                  <select {...regItem('pecaId')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Selecione (opcional)</option>
                    {pecas.map((p: any) => <option key={p.id} value={p.id}>{p.nome} — Estoque: {p.quantidadeEstoque}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-slate-700">Descrição *</label>
                <input {...regItem('descricao')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                {errItem.descricao && <p className="text-red-500 text-xs mt-1">{errItem.descricao.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-slate-700">Quantidade *</label>
                  <input {...regItem('quantidade')} type="number" step="0.01" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  {errItem.quantidade && <p className="text-red-500 text-xs mt-1">{errItem.quantidade.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Preço Unit. *</label>
                  <input {...regItem('precoUnitario')} type="number" step="0.01" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  {errItem.precoUnitario && <p className="text-red-500 text-xs mt-1">{errItem.precoUnitario.message}</p>}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalItem(false)} className="flex-1 px-4 py-2 border rounded-md text-sm hover:bg-slate-50">Cancelar</button>
                <button type="submit" disabled={adicionarItem.isPending} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-50">
                  {adicionarItem.isPending ? 'Adicionando...' : 'Adicionar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
