import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api, extrairErro } from '../services/api'
import PageHeader from '../components/features/PageHeader'
import { useBranding } from '../contexts/BrandingContext'

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  rascunho:   { label: 'Rascunho',        className: 'bg-slate-100 text-slate-600 border-slate-200' },
  enviado:    { label: 'Enviado',          className: 'bg-blue-100 text-blue-700 border-blue-200' },
  aprovado:   { label: 'Aprovado',         className: 'bg-green-100 text-green-700 border-green-200' },
  recusado:   { label: 'Recusado',         className: 'bg-red-100 text-red-700 border-red-200' },
  expirado:   { label: 'Expirado',         className: 'bg-orange-100 text-orange-700 border-orange-200' },
  convertido: { label: 'Convertido em OS', className: 'bg-purple-100 text-purple-700 border-purple-200' },
}

const PROXIMOS_STATUS: Record<string, { status: string; label: string; variant: 'primary' | 'success' | 'danger' | 'secondary' }[]> = {
  rascunho: [
    { status: 'enviado', label: 'Marcar como Enviado', variant: 'primary' },
    { status: 'recusado', label: 'Marcar Recusado', variant: 'danger' },
  ],
  enviado: [
    { status: 'aprovado', label: 'Marcar Aprovado', variant: 'success' },
    { status: 'recusado', label: 'Marcar Recusado', variant: 'danger' },
    { status: 'expirado', label: 'Marcar Expirado', variant: 'secondary' },
  ],
  aprovado: [],
  recusado: [],
  expirado: [],
  convertido: [],
}

const VARIANT_CLASS = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700',
  success: 'bg-green-600 text-white hover:bg-green-700',
  danger: 'border border-red-200 text-red-600 hover:bg-red-50',
  secondary: 'border border-slate-300 text-slate-600 hover:bg-slate-50',
}

function moeda(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function OrcamentoDetalhe() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const branding = useBranding()

  const { data: orc, isLoading } = useQuery({
    queryKey: ['orcamento', id],
    queryFn: () => api.get(`/orcamentos/${id}`).then(r => r.data),
  })

  const atualizarStatus = useMutation({
    mutationFn: (status: string) => api.patch(`/orcamentos/${id}/status`, { status }).then(r => r.data),
    onSuccess: () => { toast.success('Status atualizado!'); qc.invalidateQueries({ queryKey: ['orcamento', id] }) },
    onError: (e) => toast.error(extrairErro(e)),
  })

  const converter = useMutation({
    mutationFn: () => api.post(`/orcamentos/${id}/converter`).then(r => r.data),
    onSuccess: (os) => {
      toast.success(`OS ${os.numeroFormatado} criada!`)
      navigate(`/ordens/${os.id}`)
    },
    onError: (e) => toast.error(extrairErro(e)),
  })

  const excluir = useMutation({
    mutationFn: () => api.delete(`/orcamentos/${id}`),
    onSuccess: () => { toast.success('Orçamento excluído'); navigate('/orcamentos') },
    onError: (e) => toast.error(extrairErro(e)),
  })

  function imprimirOrcamento() {
    window.print()
  }

  function enviarWhatsApp() {
    if (!orc) return
    const tel = orc.veiculo.cliente.telefone.replace(/\D/g, '')
    const linhaItens = orc.itens.length
      ? '\n' + orc.itens.map((i: any) => `• ${i.descricao} — ${moeda(i.quantidade * i.precoUnitario)}`).join('\n')
      : ''
    const msg = `Olá ${orc.veiculo.cliente.nome}!\n\nSegue o orçamento ${orc.numeroFormatado} da ${branding.nome}:\n\n*Veículo:* ${orc.veiculo.marca} ${orc.veiculo.modelo} (${orc.veiculo.placa})${linhaItens}\n\n*Total: ${moeda(orc.valorTotal)}*\n\nQualquer dúvida estamos à disposição!`
    window.open(`https://wa.me/55${tel}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  if (isLoading) return <div className="flex items-center justify-center h-48 text-muted-foreground">Carregando...</div>
  if (!orc) return <div className="text-center py-16 text-muted-foreground">Orçamento não encontrado</div>

  const cfg = STATUS_CONFIG[orc.status] ?? STATUS_CONFIG.rascunho
  const proximos = PROXIMOS_STATUS[orc.status] ?? []

  return (
    <div>
      <PageHeader
        titulo={orc.numeroFormatado}
        breadcrumb={['Orçamentos', orc.numeroFormatado]}
        acao={
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.className}`}>{cfg.label}</span>

            {proximos.map(p => (
              <button
                key={p.status}
                onClick={() => atualizarStatus.mutate(p.status)}
                disabled={atualizarStatus.isPending}
                className={`px-3 py-1.5 rounded-md text-xs font-medium ${VARIANT_CLASS[p.variant]}`}
              >
                {p.label}
              </button>
            ))}

            {orc.status === 'aprovado' && (
              <button
                onClick={() => { if (confirm('Converter este orçamento em Ordem de Serviço?')) converter.mutate() }}
                disabled={converter.isPending}
                className="px-3 py-1.5 rounded-md text-xs font-medium bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
              >
                {converter.isPending ? 'Convertendo...' : '→ Converter em OS'}
              </button>
            )}

            <button
              onClick={imprimirOrcamento}
              className="px-3 py-1.5 rounded-md text-xs font-medium border border-slate-300 text-slate-600 hover:bg-slate-50 flex items-center gap-1"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              Imprimir
            </button>
            <button
              onClick={enviarWhatsApp}
              className="px-3 py-1.5 rounded-md text-xs font-medium bg-green-600 text-white hover:bg-green-700 flex items-center gap-1"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              WhatsApp
            </button>

            {!['convertido'].includes(orc.status) && (
              <button
                onClick={() => { if (confirm('Excluir este orçamento?')) excluir.mutate() }}
                className="px-3 py-1.5 rounded-md text-xs font-medium border border-red-200 text-red-600 hover:bg-red-50"
              >
                Excluir
              </button>
            )}
          </div>
        }
      />

      {/* Cards de resumo */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Cliente</p>
          <p className="font-medium mt-1">{orc.veiculo.cliente.nome}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Veículo</p>
          <p className="font-medium mt-1">{orc.veiculo.marca} {orc.veiculo.modelo}</p>
          <p className="text-xs text-muted-foreground font-mono">{orc.veiculo.placa}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Criado em</p>
          <p className="font-medium mt-1">{new Date(orc.criadoEm).toLocaleDateString('pt-BR')}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="font-medium mt-1">{moeda(orc.valorTotal)}</p>
        </div>
      </div>

      {/* Validade */}
      {orc.validoAte && (
        <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
          Válido até: <strong>{new Date(orc.validoAte).toLocaleDateString('pt-BR')}</strong>
        </div>
      )}

      {/* Descrição */}
      <div className="rounded-lg border bg-card p-6 mb-4 space-y-3">
        <h2 className="font-semibold">Descrição</h2>
        <p>{orc.descricao}</p>
        {orc.observacoes && (
          <div>
            <p className="text-sm font-medium text-muted-foreground">Observações</p>
            <p className="mt-1 text-sm">{orc.observacoes}</p>
          </div>
        )}
      </div>

      {/* Itens */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h2 className="font-semibold">Itens ({orc.itens.length})</h2>
        </div>
        {!orc.itens.length ? (
          <div className="text-center py-8 text-muted-foreground text-sm">Nenhum item adicionado</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tipo</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Descrição</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Qtd</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Unit.</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Total</th>
              </tr>
            </thead>
            <tbody>
              {orc.itens.map((item: any) => (
                <tr key={item.id} className="border-b last:border-0">
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs ${item.tipo === 'peca' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                      {item.tipo === 'peca' ? 'Peça' : 'Serviço'}
                    </span>
                  </td>
                  <td className="px-4 py-3">{item.descricao}</td>
                  <td className="px-4 py-3 text-right">{item.quantidade}</td>
                  <td className="px-4 py-3 text-right">{moeda(item.precoUnitario)}</td>
                  <td className="px-4 py-3 text-right font-medium">{moeda(item.quantidade * item.precoUnitario)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t bg-muted/30">
                <td colSpan={4} className="px-4 py-3 text-right font-medium">Total</td>
                <td className="px-4 py-3 text-right font-bold text-lg">{moeda(orc.valorTotal)}</td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>

      {/* Bloco de impressão */}
      <div id="print-orc" className="hidden">
        <style>{`
          @media print {
            body > * { display: none !important; }
            #print-orc { display: block !important; position: fixed; top: 0; left: 0; width: 100%; padding: 32px; font-family: sans-serif; font-size: 12px; color: #000; }
            .porc-table { width: 100%; border-collapse: collapse; margin-top: 12px; }
            .porc-table th, .porc-table td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
            .porc-table th { background: #f4f4f4; font-weight: 600; }
            .porc-table td.right, .porc-table th.right { text-align: right; }
            .porc-row { display: flex; justify-content: space-between; margin: 4px 0; }
            .porc-label { color: #555; }
            .porc-divider { border: none; border-top: 1px solid #ccc; margin: 16px 0; }
            .porc-sig { margin-top: 48px; border-top: 1px solid #000; width: 280px; text-align: center; padding-top: 8px; font-size: 11px; }
          }
        `}</style>

        <div className="porc-row" style={{ alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{branding.nome}</h1>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>ORÇAMENTO</h2>
            <p style={{ margin: '2px 0', fontSize: 14 }}>{orc.numeroFormatado}</p>
            <p style={{ margin: '2px 0', color: '#555' }}>Data: {new Date(orc.criadoEm).toLocaleDateString('pt-BR')}</p>
            {orc.validoAte && <p style={{ margin: '2px 0', color: '#555' }}>Válido até: {new Date(orc.validoAte).toLocaleDateString('pt-BR')}</p>}
          </div>
        </div>

        <hr className="porc-divider" />

        <div style={{ marginBottom: 12 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>DADOS DO CLIENTE</h3>
          <div className="porc-row"><span className="porc-label">Nome:</span><span>{orc.veiculo.cliente.nome}</span></div>
          <div className="porc-row"><span className="porc-label">Telefone:</span><span>{orc.veiculo.cliente.telefone}</span></div>
          {orc.veiculo.cliente.email && <div className="porc-row"><span className="porc-label">E-mail:</span><span>{orc.veiculo.cliente.email}</span></div>}
        </div>

        <div style={{ marginBottom: 12 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>VEÍCULO</h3>
          <div className="porc-row"><span className="porc-label">Veículo:</span><span>{orc.veiculo.marca} {orc.veiculo.modelo} {orc.veiculo.ano}</span></div>
          <div className="porc-row"><span className="porc-label">Placa:</span><span>{orc.veiculo.placa}</span></div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>DESCRIÇÃO DO SERVIÇO</h3>
          <p style={{ margin: 0 }}>{orc.descricao}</p>
          {orc.observacoes && <p style={{ margin: '4px 0 0', color: '#555' }}>Obs: {orc.observacoes}</p>}
        </div>

        {orc.itens.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>ITENS</h3>
            <table className="porc-table">
              <thead>
                <tr>
                  <th>Tipo</th><th>Descrição</th>
                  <th className="right">Qtd</th><th className="right">Unit.</th><th className="right">Total</th>
                </tr>
              </thead>
              <tbody>
                {orc.itens.map((item: any) => (
                  <tr key={item.id}>
                    <td>{item.tipo === 'peca' ? 'Peça' : 'Serviço'}</td>
                    <td>{item.descricao}</td>
                    <td className="right">{item.quantidade}</td>
                    <td className="right">{moeda(item.precoUnitario)}</td>
                    <td className="right">{moeda(item.quantidade * item.precoUnitario)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4} className="right" style={{ fontWeight: 700 }}>TOTAL</td>
                  <td className="right" style={{ fontWeight: 700 }}>{moeda(orc.valorTotal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        <div style={{ marginTop: 32, fontSize: 11, color: '#555' }}>
          Este orçamento tem validade conforme indicado acima. Sujeito a alterações após vistoria.
        </div>

        <div style={{ marginTop: 32 }}>
          <div className="porc-sig">Assinatura e Aprovação do Cliente</div>
        </div>
      </div>

      {/* Banner converter */}
      {orc.status === 'aprovado' && (
        <div className="mt-6 p-4 rounded-lg bg-purple-50 border border-purple-200 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-purple-900">Orçamento aprovado!</p>
            <p className="text-sm text-purple-700 mt-0.5">Converta em Ordem de Serviço para iniciar o atendimento.</p>
          </div>
          <button
            onClick={() => { if (confirm('Converter em OS?')) converter.mutate() }}
            disabled={converter.isPending}
            className="shrink-0 px-4 py-2 bg-purple-600 text-white rounded-md text-sm font-medium hover:bg-purple-700 disabled:opacity-50"
          >
            {converter.isPending ? 'Convertendo...' : '→ Criar OS'}
          </button>
        </div>
      )}
    </div>
  )
}
