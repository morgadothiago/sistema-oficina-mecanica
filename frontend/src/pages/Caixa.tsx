import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api, extrairErro } from '../services/api'
import PageHeader from '../components/features/PageHeader'

interface CaixaAtual {
  id: string
  status: string
  saldoInicial: number
  totalEntradas: number
  totalSaidas: number
  saldoAtual: number
  dataAbertura: string
  movimentacoes: Movimentacao[]
}

interface Movimentacao {
  id: string
  tipo: 'entrada' | 'saida'
  descricao: string
  valor: number
  formaPagamento?: string
  dataHora: string
}

interface CaixaFechado {
  id: string
  status: string
  saldoInicial: number
  saldoFinal: number
  dataAbertura: string
  dataFechamento: string
  totalEntradas: number
  totalSaidas: number
}

const FORMA_LABEL: Record<string, string> = {
  dinheiro: 'Dinheiro', cartao_credito: 'Cartão Crédito',
  cartao_debito: 'Cartão Débito', pix: 'PIX', outro: 'Outro',
}

function moeda(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function Caixa() {
  const qc = useQueryClient()
  const [aba, setAba] = useState<'movimentacoes' | 'historico'>('movimentacoes')
  const [modalAbrir, setModalAbrir] = useState(false)
  const [modalMov, setModalMov] = useState(false)
  const [modalFechar, setModalFechar] = useState(false)

  const { data: caixa, isLoading } = useQuery<CaixaAtual | null>({
    queryKey: ['caixa-atual'],
    queryFn: () => api.get('/caixa/atual').then(r => r.data),
  })

  const { data: historico = [] } = useQuery<CaixaFechado[]>({
    queryKey: ['caixa-historico'],
    queryFn: () => api.get('/caixa/historico').then(r => r.data),
    enabled: aba === 'historico',
  })

  const abrirCaixa = useMutation({
    mutationFn: (saldoInicial: number) => api.post('/caixa/abrir', { saldoInicial }).then(r => r.data),
    onSuccess: () => { toast.success('Caixa aberto!'); qc.invalidateQueries({ queryKey: ['caixa-atual'] }); setModalAbrir(false) },
    onError: (e) => toast.error(extrairErro(e)),
  })

  const fecharCaixa = useMutation({
    mutationFn: () => api.post('/caixa/fechar').then(r => r.data),
    onSuccess: () => { toast.success('Caixa fechado!'); qc.invalidateQueries({ queryKey: ['caixa-atual'] }); setModalFechar(false) },
    onError: (e) => toast.error(extrairErro(e)),
  })

  const addMovimentacao = useMutation({
    mutationFn: (data: { tipo: string; descricao: string; valor: number; formaPagamento?: string }) =>
      api.post('/caixa/movimentacao', data).then(r => r.data),
    onSuccess: () => { toast.success('Movimentação registrada!'); qc.invalidateQueries({ queryKey: ['caixa-atual'] }); setModalMov(false) },
    onError: (e) => toast.error(extrairErro(e)),
  })

  const [saldoInput, setSaldoInput] = useState('')
  const [movTipo, setMovTipo] = useState<'entrada' | 'saida'>('entrada')
  const [movDesc, setMovDesc] = useState('')
  const [movValor, setMovValor] = useState('')
  const [movForma, setMovForma] = useState('')

  return (
    <div>
      <PageHeader titulo="Caixa" />

      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />)}
          </div>
        </div>
      ) : !caixa ? (
        <div className="rounded-lg border bg-card p-12 text-center">
          <p className="text-muted-foreground mb-4">Nenhum caixa aberto</p>
          <button onClick={() => setModalAbrir(true)} className="px-6 py-2.5 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
            Abrir Caixa
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3 mb-6">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${caixa.status === 'aberto' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'}`}>
              {caixa.status === 'aberto' ? '● Aberto' : 'Fechado'}
            </span>
            <span className="text-xs text-muted-foreground">
              Aberto em {new Date(caixa.dataAbertura).toLocaleString('pt-BR')}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="rounded-lg border bg-card p-5">
              <p className="text-xs text-muted-foreground">Saldo Inicial</p>
              <p className="text-2xl font-bold mt-1">{moeda(caixa.saldoInicial)}</p>
            </div>
            <div className="rounded-lg border bg-card p-5">
              <p className="text-xs text-muted-foreground">Entradas</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{moeda(caixa.totalEntradas)}</p>
            </div>
            <div className="rounded-lg border bg-card p-5">
              <p className="text-xs text-muted-foreground">Saídas</p>
              <p className="text-2xl font-bold text-red-600 mt-1">{moeda(caixa.totalSaidas)}</p>
            </div>
            <div className="rounded-lg border bg-card p-5">
              <p className="text-xs text-muted-foreground">Saldo Atual</p>
              <p className={`text-2xl font-bold mt-1 ${caixa.saldoAtual >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {moeda(caixa.saldoAtual)}
              </p>
            </div>
          </div>

          <div className="flex gap-2 mb-6">
            <button onClick={() => setModalMov(true)} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
              + Nova Movimentação
            </button>
            <button onClick={() => setModalFechar(true)} className="px-4 py-2 border border-red-200 text-red-600 rounded-md text-sm hover:bg-red-50">
              Fechar Caixa
            </button>
          </div>

          <div className="flex gap-1 mb-4 border-b">
            {(['movimentacoes', 'historico'] as const).map(t => (
              <button key={t} onClick={() => setAba(t)}
                className={`px-4 py-2 text-sm -mb-px border-b-2 transition-colors ${aba === t ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-muted-foreground'}`}>
                {t === 'movimentacoes' ? `Movimentações (${caixa.movimentacoes.length})` : 'Histórico'}
              </button>
            ))}
          </div>

          {aba === 'movimentacoes' && (
            !caixa.movimentacoes.length ? (
              <div className="text-center py-12 text-muted-foreground rounded-lg border bg-card">Nenhuma movimentação</div>
            ) : (
              <div className="rounded-lg border bg-card overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Data/Hora</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tipo</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Descrição</th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">Valor</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Forma</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caixa.movimentacoes.map(m => (
                      <tr key={m.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="px-4 py-3 text-muted-foreground">{new Date(m.dataHora).toLocaleString('pt-BR')}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-xs ${m.tipo === 'entrada' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {m.tipo === 'entrada' ? 'Entrada' : 'Saída'}
                          </span>
                        </td>
                        <td className="px-4 py-3">{m.descricao}</td>
                        <td className={`px-4 py-3 text-right font-medium ${m.tipo === 'entrada' ? 'text-green-600' : 'text-red-600'}`}>
                          {m.tipo === 'entrada' ? '+' : '-'}{moeda(m.valor)}
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">
                          {m.formaPagamento ? FORMA_LABEL[m.formaPagamento] : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {aba === 'historico' && (
            !historico.length ? (
              <div className="text-center py-12 text-muted-foreground rounded-lg border bg-card">Nenhum caixa fechado</div>
            ) : (
              <div className="rounded-lg border bg-card overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Abertura</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Fechamento</th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">Saldo Inicial</th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">Entradas</th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">Saídas</th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">Saldo Final</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historico.map(c => (
                      <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="px-4 py-3">{new Date(c.dataAbertura).toLocaleDateString('pt-BR')}</td>
                        <td className="px-4 py-3">{new Date(c.dataFechamento).toLocaleString('pt-BR')}</td>
                        <td className="px-4 py-3 text-right">{moeda(c.saldoInicial)}</td>
                        <td className="px-4 py-3 text-right text-green-600">{moeda(c.totalEntradas)}</td>
                        <td className="px-4 py-3 text-right text-red-600">{moeda(c.totalSaidas)}</td>
                        <td className="px-4 py-3 text-right font-medium">{moeda(c.saldoFinal ?? 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* Modal abrir caixa */}
          {modalAbrir && <AbrirCaixaModal />}
          {/* Modal nova movimentacao */}
          {modalMov && <NovaMovimentacaoModal />}
          {/* Modal fechar caixa */}
          {modalFechar && <FecharCaixaModal />}
        </>
      )}

      {/* Modals fora do else para nao perder estado */}
      {!caixa && modalAbrir && <AbrirCaixaModal />}
    </div>
  )

  function AbrirCaixaModal() {
    const [valor, setValor] = useState('')
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/50" onClick={() => setModalAbrir(false)} />
        <div className="relative bg-white rounded-lg p-6 w-full max-w-sm mx-4 shadow-xl">
          <h2 className="text-lg font-semibold mb-4">Abrir Caixa</h2>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-slate-700">Saldo Inicial (R$)</label>
              <input type="number" step="0.01" value={valor} onChange={e => setValor(e.target.value)}
                className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setModalAbrir(false)} className="flex-1 px-4 py-2 border rounded-md text-sm hover:bg-slate-50">Cancelar</button>
              <button onClick={() => abrirCaixa.mutate(Number(valor) || 0)} disabled={abrirCaixa.isPending}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-50">
                {abrirCaixa.isPending ? 'Abrindo...' : 'Abrir'}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  function NovaMovimentacaoModal() {
    const [tipo, setTipo] = useState<'entrada' | 'saida'>('entrada')
    const [descricao, setDescricao] = useState('')
    const [valor, setValor] = useState('')
    const [forma, setForma] = useState('')
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/50" onClick={() => setModalMov(false)} />
        <div className="relative bg-white rounded-lg p-6 w-full max-w-md mx-4 shadow-xl">
          <h2 className="text-lg font-semibold mb-4">Nova Movimentação</h2>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-slate-700">Tipo</label>
              <select value={tipo} onChange={e => setTipo(e.target.value as 'entrada' | 'saida')}
                className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="entrada">Entrada</option>
                <option value="saida">Saída</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Descrição *</label>
              <input value={descricao} onChange={e => setDescricao(e.target.value)}
                className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Valor (R$) *</label>
              <input type="number" step="0.01" value={valor} onChange={e => setValor(e.target.value)}
                className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Forma de Pagamento</label>
              <select value={forma} onChange={e => setForma(e.target.value)}
                className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Selecione...</option>
                <option value="dinheiro">Dinheiro</option>
                <option value="cartao_credito">Cartão Crédito</option>
                <option value="cartao_debito">Cartão Débito</option>
                <option value="pix">PIX</option>
                <option value="outro">Outro</option>
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setModalMov(false)} className="flex-1 px-4 py-2 border rounded-md text-sm hover:bg-slate-50">Cancelar</button>
              <button onClick={() => {
                if (!descricao || !valor) { toast.error('Preencha descrição e valor'); return }
                addMovimentacao.mutate({ tipo, descricao, valor: Number(valor), formaPagamento: forma || undefined })
              }} disabled={addMovimentacao.isPending}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-50">
                {addMovimentacao.isPending ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  function FecharCaixaModal() {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/50" onClick={() => setModalFechar(false)} />
        <div className="relative bg-white rounded-lg p-6 w-full max-w-sm mx-4 shadow-xl">
          <h2 className="text-lg font-semibold mb-2">Fechar Caixa</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Saldo atual: <strong>{moeda(caixa?.saldoAtual ?? 0)}</strong>
          </p>
          <p className="text-sm text-muted-foreground mb-6">Tem certeza que deseja fechar o caixa?</p>
          <div className="flex gap-3">
            <button onClick={() => setModalFechar(false)} className="flex-1 px-4 py-2 border rounded-md text-sm hover:bg-slate-50">Cancelar</button>
            <button onClick={() => fecharCaixa.mutate()} disabled={fecharCaixa.isPending}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 disabled:opacity-50">
              {fecharCaixa.isPending ? 'Fechando...' : 'Fechar Caixa'}
            </button>
          </div>
        </div>
      </div>
    )
  }
}
