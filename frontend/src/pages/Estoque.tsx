import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { api } from '../services/api'
import PageHeader from '../components/features/PageHeader'
import SearchInput from '../components/features/SearchInput'

const schema = z.object({
  nome: z.string().min(1, 'Nome obrigatório'),
  codigo: z.string().optional(),
  descricao: z.string().optional(),
  quantidadeEstoque: z.coerce.number().min(0),
  estoqueMinimo: z.coerce.number().min(0),
  precoCusto: z.coerce.number().min(0),
  precoVenda: z.coerce.number().min(0),
  unidade: z.enum(['un', 'm', 'kg', 'l']),
})
type FormData = z.infer<typeof schema>

interface Peca {
  id: string
  nome: string
  codigo?: string
  quantidadeEstoque: number
  estoqueMinimo: number
  precoCusto: number
  precoVenda: number
  unidade: string
  estoqueAbaixoMinimo: boolean
}

function Modal({ onClose, inicial }: { onClose: () => void; inicial?: Peca }) {
  const qc = useQueryClient()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: inicial ? { ...inicial, unidade: inicial.unidade as any } : { quantidadeEstoque: 0, estoqueMinimo: 1, precoCusto: 0, precoVenda: 0, unidade: 'un' },
  })

  const salvar = useMutation({
    mutationFn: (data: FormData) => inicial
      ? api.put(`/pecas/${inicial.id}`, data).then(r => r.data)
      : api.post('/pecas', data).then(r => r.data),
    onSuccess: () => { toast.success(inicial ? 'Peça atualizada!' : 'Peça cadastrada!'); qc.invalidateQueries({ queryKey: ['pecas'] }); onClose() },
    onError: () => toast.error('Erro ao salvar peça'),
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-lg p-6 w-full max-w-lg mx-4 shadow-xl overflow-y-auto max-h-[90vh]">
        <h2 className="text-lg font-semibold mb-4">{inicial ? 'Editar Peça' : 'Nova Peça'}</h2>
        <form onSubmit={handleSubmit(d => salvar.mutate(d))} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-sm font-medium text-slate-700">Nome *</label>
              <input {...register('nome')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.nome && <p className="text-red-500 text-xs mt-1">{errors.nome.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Código</label>
              <input {...register('codigo')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Unidade</label>
              <select {...register('unidade')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="un">Unidade</option>
                <option value="m">Metro</option>
                <option value="kg">Kg</option>
                <option value="l">Litro</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Qtd. Estoque</label>
              <input {...register('quantidadeEstoque')} type="number" step="0.01" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Estoque Mínimo</label>
              <input {...register('estoqueMinimo')} type="number" step="0.01" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Preço de Custo</label>
              <input {...register('precoCusto')} type="number" step="0.01" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Preço de Venda</label>
              <input {...register('precoVenda')} type="number" step="0.01" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border rounded-md text-sm hover:bg-slate-50">Cancelar</button>
            <button type="submit" disabled={salvar.isPending} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-50">
              {salvar.isPending ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Estoque() {
  const qc = useQueryClient()
  const [busca, setBusca] = useState('')
  const [modal, setModal] = useState<{ aberto: boolean; peca?: Peca }>({ aberto: false })

  const { data: pecas = [], isLoading } = useQuery<Peca[]>({
    queryKey: ['pecas', busca],
    queryFn: () => api.get('/pecas', { params: { busca } }).then(r => r.data),
  })

  const excluir = useMutation({
    mutationFn: (id: string) => api.delete(`/pecas/${id}`),
    onSuccess: () => { toast.success('Peça excluída'); qc.invalidateQueries({ queryKey: ['pecas'] }) },
    onError: () => toast.error('Erro ao excluir'),
  })

  const baixoEstoque = pecas.filter(p => p.estoqueAbaixoMinimo)

  return (
    <div>
      <PageHeader
        titulo="Estoque"
        acao={<button onClick={() => setModal({ aberto: true })} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">+ Nova Peça</button>}
      />

      {baixoEstoque.length > 0 && (
        <div className="mb-4 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
          <span className="text-red-500 text-lg">⚠️</span>
          <div>
            <p className="text-sm font-medium text-red-800">{baixoEstoque.length} peça{baixoEstoque.length > 1 ? 's' : ''} abaixo do estoque mínimo</p>
            <p className="text-xs text-red-600 mt-0.5">{baixoEstoque.map(p => p.nome).join(', ')}</p>
          </div>
        </div>
      )}

      <div className="mb-4 max-w-sm">
        <SearchInput placeholder="Buscar por nome ou código..." onBusca={setBusca} />
      </div>

      {isLoading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-muted animate-pulse rounded" />)}</div>
      ) : !pecas.length ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="text-4xl mb-3">📦</div>
          <p>Nenhuma peça cadastrada</p>
          <button onClick={() => setModal({ aberto: true })} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">Cadastrar primeira peça</button>
        </div>
      ) : (
        <div className="rounded-lg border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Nome</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Código</th>
                <th className="px-4 py-3 text-center font-medium text-muted-foreground">Estoque</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground hidden md:table-cell">Venda</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Ações</th>
              </tr>
            </thead>
            <tbody>
              {pecas.map(p => (
                <tr key={p.id} className={`border-b last:border-0 hover:bg-muted/30 transition-colors ${p.estoqueAbaixoMinimo ? 'bg-red-50/50' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="font-medium flex items-center gap-2">
                      {p.nome}
                      {p.estoqueAbaixoMinimo && <span className="text-xs px-1.5 py-0.5 bg-red-100 text-red-700 rounded">Baixo</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground font-mono">{p.codigo ?? '—'}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-medium ${p.estoqueAbaixoMinimo ? 'text-red-600' : 'text-green-700'}`}>
                      {p.quantidadeEstoque} {p.unidade}
                    </span>
                    <span className="text-xs text-muted-foreground ml-1">(mín: {p.estoqueMinimo})</span>
                  </td>
                  <td className="px-4 py-3 text-right hidden md:table-cell">{p.precoVenda.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => setModal({ aberto: true, peca: p })} className="text-xs px-2 py-1 border rounded hover:bg-slate-50">Editar</button>
                      <button onClick={() => { if (confirm('Excluir peça?')) excluir.mutate(p.id) }} className="text-xs px-2 py-1 border border-red-200 text-red-600 rounded hover:bg-red-50">Excluir</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {modal.aberto && <Modal onClose={() => setModal({ aberto: false })} inicial={modal.peca} />}
    </div>
  )
}
