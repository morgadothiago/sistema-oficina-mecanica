import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { api, extrairErro } from '../services/api'
import PageHeader from '../components/features/PageHeader'

const dadosSchema = z.object({
  clienteId: z.string().min(1, 'Selecione um cliente'),
  veiculoId: z.string().min(1, 'Selecione um veículo'),
  descricao: z.string().min(5, 'Descreva o serviço (mín. 5 caracteres)'),
  observacoes: z.string().optional(),
  validoAte: z.string().optional(),
})
type DadosOrc = z.infer<typeof dadosSchema>

interface ItemForm {
  id: string
  tipo: 'servico' | 'peca'
  descricao: string
  quantidade: number
  precoUnitario: number
}

interface Cliente { id: string; nome: string }
interface Veiculo { id: string; placa: string; marca: string; modelo: string; ano: number }

function moeda(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export default function OrcamentoNovo() {
  const navigate = useNavigate()
  const [etapa, setEtapa] = useState<1 | 2 | 3>(1)
  const [itens, setItens] = useState<ItemForm[]>([])
  const [modalItem, setModalItem] = useState(false)

  const form = useForm<DadosOrc>({ resolver: zodResolver(dadosSchema) })
  const { register, handleSubmit, watch, setValue, trigger, formState: { errors } } = form
  const clienteId = watch('clienteId')

  const { data: clientesData } = useQuery({
    queryKey: ['clientes-select'],
    queryFn: () => api.get('/clientes', { params: { por_pagina: 200 } }).then(r => r.data),
  })
  const { data: veiculos = [] } = useQuery<Veiculo[]>({
    queryKey: ['veiculos-cliente', clienteId],
    queryFn: () => api.get('/veiculos', { params: { clienteId } }).then(r => r.data),
    enabled: !!clienteId,
  })

  const clientes: Cliente[] = clientesData?.clientes ?? []

  const criar = useMutation({
    mutationFn: (dados: DadosOrc) =>
      api.post('/orcamentos', {
        veiculoId: dados.veiculoId,
        descricao: dados.descricao,
        observacoes: dados.observacoes || undefined,
        validoAte: dados.validoAte || undefined,
        itens: itens.map(i => ({ tipo: i.tipo, descricao: i.descricao, quantidade: i.quantidade, precoUnitario: i.precoUnitario })),
      }).then(r => r.data),
    onSuccess: (orc) => {
      toast.success(`${orc.numeroFormatado} criado!`)
      navigate(`/orcamentos/${orc.id}`)
    },
    onError: (e) => toast.error(extrairErro(e)),
  })

  function adicionarItem(item: ItemForm) {
    setItens(prev => [...prev, item])
    setModalItem(false)
  }

  function total() {
    return itens.reduce((acc, i) => acc + i.quantidade * i.precoUnitario, 0)
  }

  async function irEtapa2() {
    if (await trigger()) setEtapa(2)
  }

  return (
    <div className="max-w-2xl">
      <PageHeader titulo="Novo Orçamento" breadcrumb={['Orçamentos', 'Novo']} />

      <div className="flex items-center gap-2 mb-6">
        {[1, 2, 3].map(e => (
          <div key={e} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${etapa >= e ? 'bg-blue-600 text-white' : 'bg-muted text-muted-foreground'}`}>{e}</div>
            <span className={`text-sm ${etapa === e ? 'font-medium' : 'text-muted-foreground'}`}>{e === 1 ? 'Dados' : e === 2 ? 'Itens' : 'Revisão'}</span>
            {e < 3 && <div className={`w-8 h-0.5 ${etapa > e ? 'bg-blue-600' : 'bg-muted'}`} />}
          </div>
        ))}
      </div>

      {etapa === 1 && (
        <div className="space-y-6">
          <div className="rounded-lg border bg-card p-6 space-y-4">
            <h2 className="font-semibold border-b pb-2">Veículo</h2>
            <div>
              <label className="text-sm font-medium text-slate-700">Cliente *</label>
              <select
                {...register('clienteId')}
                onChange={e => { setValue('clienteId', e.target.value); setValue('veiculoId', '') }}
                className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Selecione o cliente...</option>
                {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
              {errors.clienteId && <p className="text-red-500 text-xs mt-1">{errors.clienteId.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Veículo *</label>
              <select
                {...register('veiculoId')}
                disabled={!clienteId}
                className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <option value="">{clienteId ? 'Selecione o veículo...' : 'Selecione um cliente primeiro'}</option>
                {veiculos.map(v => <option key={v.id} value={v.id}>{v.marca} {v.modelo} ({v.placa}) — {v.ano}</option>)}
              </select>
              {errors.veiculoId && <p className="text-red-500 text-xs mt-1">{errors.veiculoId.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Válido até</label>
              <input {...register('validoAte')} type="date" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div className="rounded-lg border bg-card p-6 space-y-4">
            <h2 className="font-semibold border-b pb-2">Descrição</h2>
            <div>
              <label className="text-sm font-medium text-slate-700">Serviço / Problema *</label>
              <textarea {...register('descricao')} rows={3} placeholder="Descreva o serviço a ser realizado..." className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              {errors.descricao && <p className="text-red-500 text-xs mt-1">{errors.descricao.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Observações</label>
              <textarea {...register('observacoes')} rows={2} placeholder="Observações adicionais..." className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            </div>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => navigate('/orcamentos')} className="flex-1 px-4 py-2.5 border rounded-md text-sm hover:bg-slate-50">Cancelar</button>
            <button onClick={irEtapa2} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">Próximo: Itens →</button>
          </div>
        </div>
      )}

      {etapa === 2 && (
        <div className="space-y-6">
          <div className="rounded-lg border bg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Itens do Orçamento</h2>
              <button onClick={() => setModalItem(true)} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">+ Adicionar Item</button>
            </div>
            {!itens.length ? (
              <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">Nenhum item. Você pode adicionar depois.</div>
            ) : (
              <div className="overflow-hidden border rounded-lg">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tipo</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Descrição</th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">Qtd</th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">Unit.</th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">Total</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {itens.map(item => (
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
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => setItens(p => p.filter(i => i.id !== item.id))} className="text-xs text-red-600 hover:underline">Remover</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t bg-muted/30">
                      <td colSpan={4} className="px-4 py-3 text-right font-medium">Total</td>
                      <td className="px-4 py-3 text-right font-bold text-lg">{moeda(total())}</td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <button onClick={() => setEtapa(1)} className="flex-1 px-4 py-2.5 border rounded-md text-sm hover:bg-slate-50">← Voltar</button>
            <button onClick={() => setEtapa(3)} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">Próximo: Revisão →</button>
          </div>
        </div>
      )}

      {etapa === 3 && (
        <div className="space-y-6">
          <div className="rounded-lg border bg-card p-6 space-y-3">
            <h2 className="font-semibold border-b pb-2">Resumo do Orçamento</h2>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <span className="text-muted-foreground">Cliente:</span>
              <span>{clientes.find(c => c.id === watch('clienteId'))?.nome}</span>
              <span className="text-muted-foreground">Veículo:</span>
              <span>{veiculos.find(v => v.id === watch('veiculoId'))?.marca} {veiculos.find(v => v.id === watch('veiculoId'))?.modelo} ({veiculos.find(v => v.id === watch('veiculoId'))?.placa})</span>
              <span className="text-muted-foreground">Serviço:</span>
              <span className="line-clamp-2">{watch('descricao')}</span>
              {watch('validoAte') && <><span className="text-muted-foreground">Válido até:</span><span>{new Date(watch('validoAte')!).toLocaleDateString('pt-BR')}</span></>}
            </div>
          </div>

          {itens.length > 0 && (
            <div className="rounded-lg border bg-card p-6 space-y-3">
              <h2 className="font-semibold border-b pb-2">Itens ({itens.length})</h2>
              {itens.map(i => (
                <div key={i.id} className="flex justify-between text-sm">
                  <span>{i.descricao} x{i.quantidade}</span>
                  <span className="font-medium">{moeda(i.quantidade * i.precoUnitario)}</span>
                </div>
              ))}
              <div className="border-t pt-3 flex justify-between font-bold text-lg">
                <span>Total</span><span>{moeda(total())}</span>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => setEtapa(2)} className="flex-1 px-4 py-2.5 border rounded-md text-sm hover:bg-slate-50">← Voltar</button>
            <button
              onClick={() => criar.mutate(form.getValues())}
              disabled={criar.isPending}
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-50"
            >
              {criar.isPending ? 'Criando...' : 'Criar Orçamento'}
            </button>
          </div>
        </div>
      )}

      {modalItem && <ModalItem onAdicionar={adicionarItem} onFechar={() => setModalItem(false)} />}
    </div>
  )
}

function ModalItem({ onAdicionar, onFechar }: { onAdicionar: (i: ItemForm) => void; onFechar: () => void }) {
  const [tipo, setTipo] = useState<'servico' | 'peca'>('servico')
  const [descricao, setDescricao] = useState('')
  const [quantidade, setQuantidade] = useState('1')
  const [preco, setPreco] = useState('')

  function handleAdicionar() {
    if (!descricao || !preco || Number(preco) <= 0) { toast.error('Preencha descrição e preço'); return }
    onAdicionar({ id: crypto.randomUUID(), tipo, descricao, quantidade: Number(quantidade) || 1, precoUnitario: Number(preco) })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onFechar} />
      <div className="relative bg-white rounded-lg p-6 w-full max-w-md mx-4 shadow-xl">
        <h2 className="text-lg font-semibold mb-4">Adicionar Item</h2>
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-slate-700">Tipo</label>
            <select value={tipo} onChange={e => setTipo(e.target.value as 'servico' | 'peca')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="servico">Serviço</option>
              <option value="peca">Peça</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Descrição *</label>
            <input value={descricao} onChange={e => setDescricao(e.target.value)} placeholder="Ex: Troca de correia dentada" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700">Quantidade *</label>
              <input type="number" step="0.01" value={quantidade} onChange={e => setQuantidade(e.target.value)} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Preço Unit. *</label>
              <input type="number" step="0.01" value={preco} onChange={e => setPreco(e.target.value)} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={onFechar} className="flex-1 px-4 py-2 border rounded-md text-sm hover:bg-slate-50">Cancelar</button>
            <button onClick={handleAdicionar} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">Adicionar</button>
          </div>
        </div>
      </div>
    </div>
  )
}
