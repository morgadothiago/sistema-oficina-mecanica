import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { api, extrairErro } from '../services/api'
import StatusBadge from '../components/features/StatusBadge'
import PageHeader from '../components/features/PageHeader'
import { useBranding } from '../contexts/BrandingContext'
import ChecklistEntrada from '../components/features/ChecklistEntrada'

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

const STATUS_PT: Record<string, string> = {
  aberta: 'Aberta', em_andamento: 'Em Andamento', concluida: 'Concluída',
  entregue: 'Entregue', cancelada: 'Cancelada',
}

const FORMA_PAGAMENTO_PT: Record<string, string> = {
  dinheiro: 'Dinheiro', cartao_credito: 'Cartão de Crédito',
  cartao_debito: 'Cartão de Débito', pix: 'PIX', outro: 'Outro',
}

export default function OrdemDetalhe() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const branding = useBranding()
  const [aba, setAba] = useState<'detalhes' | 'itens' | 'pagamento'>('detalhes')
  const [modalItem, setModalItem] = useState(false)

  function imprimirOS() {
    window.print()
  }

  function abrirWhatsApp() {
    if (!os) return
    const telefone = os.veiculo.cliente.telefone.replace(/\D/g, '')
    const msg = `Olá ${os.veiculo.cliente.nome}! Aqui é a ${branding.nome}.\n\nSua OS ${os.numeroFormatado} está com status: *${STATUS_PT[os.status] ?? os.status}*.\n\nQualquer dúvida, pode falar com a gente!`
    window.open(`https://wa.me/55${telefone}?text=${encodeURIComponent(msg)}`, '_blank')
  }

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
    onError: (e) => toast.error(extrairErro(e)),
  })

  const adicionarItem = useMutation({
    mutationFn: (data: ItemForm) => api.post(`/ordens/${id}/itens`, data).then(r => r.data),
    onSuccess: () => { toast.success('Item adicionado!'); qc.invalidateQueries({ queryKey: ['ordem', id] }); setModalItem(false) },
    onError: (e) => toast.error(extrairErro(e)),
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
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge status={os.status} />
            <button
              onClick={abrirWhatsApp}
              className="px-3 py-1.5 rounded-md text-xs font-medium bg-green-600 text-white hover:bg-green-700 flex items-center gap-1"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              WhatsApp
            </button>
            <button
              onClick={imprimirOS}
              className="px-3 py-1.5 rounded-md text-xs font-medium border border-slate-300 text-slate-600 hover:bg-slate-50 flex items-center gap-1"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              Imprimir OS
            </button>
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
        <div className="space-y-4 max-w-2xl">
          <div className="rounded-lg border bg-card p-6 space-y-4">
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

          {os.checklistEntrada && (
            <div className="rounded-lg border bg-card p-6">
              <h3 className="font-semibold mb-4 text-slate-900">Checklist de Entrada</h3>
              <ChecklistEntrada value={os.checklistEntrada} onChange={() => {}} readOnly />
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

      {/* Bloco de impressão — visível apenas ao imprimir */}
      <div id="print-os" className="hidden">
        <style>{`
          @media print {
            body > * { display: none !important; }
            #print-os { display: block !important; position: fixed; top: 0; left: 0; width: 100%; padding: 32px; font-family: sans-serif; font-size: 12px; color: #000; }
            .print-table { width: 100%; border-collapse: collapse; margin-top: 12px; }
            .print-table th, .print-table td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
            .print-table th { background: #f4f4f4; font-weight: 600; }
            .print-table td.right, .print-table th.right { text-align: right; }
            .print-divider { border: none; border-top: 1px solid #ccc; margin: 16px 0; }
            .print-row { display: flex; justify-content: space-between; margin: 4px 0; }
            .print-label { color: #555; }
            .print-sig { margin-top: 48px; border-top: 1px solid #000; width: 280px; text-align: center; padding-top: 8px; font-size: 11px; }
          }
        `}</style>

        {/* Cabeçalho */}
        <div className="print-row" style={{ alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{branding.nome}</h1>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>ORDEM DE SERVIÇO</h2>
            <p style={{ margin: '2px 0', fontSize: 14 }}>{os.numeroFormatado}</p>
            <p style={{ margin: '2px 0', color: '#555' }}>
              Data: {new Date(os.dataEntrada).toLocaleDateString('pt-BR')}
            </p>
            <p style={{ margin: '2px 0', color: '#555' }}>
              Status: {STATUS_PT[os.status] ?? os.status}
            </p>
          </div>
        </div>

        <hr className="print-divider" />

        {/* Dados do cliente */}
        <div style={{ marginBottom: 12 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>DADOS DO CLIENTE</h3>
          <div className="print-row"><span className="print-label">Nome:</span><span>{os.veiculo.cliente.nome}</span></div>
          <div className="print-row"><span className="print-label">Telefone:</span><span>{os.veiculo.cliente.telefone}</span></div>
          {os.veiculo.cliente.email && <div className="print-row"><span className="print-label">E-mail:</span><span>{os.veiculo.cliente.email}</span></div>}
        </div>

        {/* Dados do veículo */}
        <div style={{ marginBottom: 12 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>DADOS DO VEÍCULO</h3>
          <div className="print-row"><span className="print-label">Veículo:</span><span>{os.veiculo.marca} {os.veiculo.modelo} {os.veiculo.ano}</span></div>
          <div className="print-row"><span className="print-label">Placa:</span><span>{os.veiculo.placa}</span></div>
          {os.kmEntrada && <div className="print-row"><span className="print-label">KM Entrada:</span><span>{os.kmEntrada.toLocaleString()} km</span></div>}
        </div>

        {/* Problema */}
        <div style={{ marginBottom: 12 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>DESCRIÇÃO DO PROBLEMA</h3>
          <p style={{ margin: 0 }}>{os.descricaoProblema}</p>
          {os.observacoes && <p style={{ margin: '4px 0 0', color: '#555' }}>Obs: {os.observacoes}</p>}
        </div>

        {/* Itens */}
        {os.itens.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>SERVIÇOS E PEÇAS</h3>
            <table className="print-table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Descrição</th>
                  <th className="right">Qtd</th>
                  <th className="right">Unit.</th>
                  <th className="right">Total</th>
                </tr>
              </thead>
              <tbody>
                {os.itens.map((item: any) => (
                  <tr key={item.id}>
                    <td>{item.tipo === 'peca' ? 'Peça' : 'Serviço'}</td>
                    <td>{item.descricao}</td>
                    <td className="right">{item.quantidade}</td>
                    <td className="right">{item.precoUnitario.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    <td className="right">{(item.quantidade * item.precoUnitario).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4} className="right" style={{ fontWeight: 700 }}>TOTAL</td>
                  <td className="right" style={{ fontWeight: 700 }}>{os.valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* Pagamento */}
        {os.pagamento && (
          <div style={{ marginBottom: 12 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>PAGAMENTO</h3>
            <div className="print-row"><span className="print-label">Forma:</span><span>{os.pagamento.formaPagamento ? FORMA_PAGAMENTO_PT[os.pagamento.formaPagamento] ?? os.pagamento.formaPagamento : '—'}</span></div>
            <div className="print-row"><span className="print-label">Valor Total:</span><span>{os.pagamento.valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span></div>
            <div className="print-row"><span className="print-label">Valor Pago:</span><span>{os.pagamento.valorPago.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span></div>
          </div>
        )}

        {/* Prazo */}
        {os.prazoEstimado && (
          <div className="print-row">
            <span className="print-label">Prazo Estimado:</span>
            <span>{new Date(os.prazoEstimado).toLocaleDateString('pt-BR')}</span>
          </div>
        )}

        {/* Assinatura */}
        <div style={{ marginTop: 40 }}>
          <div className="print-sig">Assinatura do Cliente</div>
        </div>
      </div>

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
