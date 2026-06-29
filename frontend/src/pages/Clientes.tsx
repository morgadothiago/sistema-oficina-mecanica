import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { api } from '../services/api'
import PageHeader from '../components/features/PageHeader'
import SearchInput from '../components/features/SearchInput'

const schema = z.object({
  nome: z.string().min(2, 'Nome obrigatório'),
  telefone: z.string().min(10, 'Telefone inválido'),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  cpf: z.string().optional(),
  cep: z.string().optional(),
  endereco: z.string().optional(),
})
type FormData = z.infer<typeof schema>

interface Cliente {
  id: string
  nome: string
  telefone: string
  email?: string
  cpf?: string
  _count: { veiculos: number }
}

function Modal({ onClose, inicial }: { onClose: () => void; inicial?: Cliente }) {
  const qc = useQueryClient()
  const { register, handleSubmit, setValue, setFocus, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: inicial ? { nome: inicial.nome, telefone: inicial.telefone, email: inicial.email ?? '', cpf: inicial.cpf ?? '', cep: '', endereco: '' } : {},
  })
  const [buscandoCep, setBuscandoCep] = useState(false)

  async function buscarCep(cepDigitado: string) {
    const cep = cepDigitado.replace(/\D/g, '')
    if (cep.length !== 8) return
    setBuscandoCep(true)
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
      const data = await res.json()
      if (data.erro) {
        toast.error('CEP não encontrado')
        return
      }
      const endereco = [data.logradouro, data.bairro, data.localidade && `${data.localidade} - ${data.uf}`]
        .filter(Boolean)
        .join(', ')
      setValue('endereco', endereco)
      setFocus('endereco')
    } catch {
      toast.error('Erro ao buscar CEP')
    } finally {
      setBuscandoCep(false)
    }
  }

  const salvar = useMutation({
    mutationFn: ({ cep, ...data }: FormData) => inicial
      ? api.patch(`/clientes/${inicial.id}`, data).then(r => r.data)
      : api.post('/clientes', data).then(r => r.data),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['clientes'], refetchType: 'all' })
      toast.success(inicial ? 'Cliente atualizado!' : 'Cliente cadastrado!')
      onClose()
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Erro ao salvar cliente'),
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-lg p-6 w-full max-w-md mx-4 shadow-xl">
        <h2 className="text-lg font-semibold mb-4">{inicial ? 'Editar Cliente' : 'Novo Cliente'}</h2>
        <form onSubmit={handleSubmit(d => salvar.mutate(d))} className="space-y-3">
          <div>
            <label className="text-sm font-medium text-slate-700">Nome *</label>
            <input {...register('nome')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.nome && <p className="text-red-500 text-xs mt-1">{errors.nome.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Telefone *</label>
            <input {...register('telefone')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            {errors.telefone && <p className="text-red-500 text-xs mt-1">{errors.telefone.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input {...register('email')} type="email" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">CPF</label>
              <input {...register('cpf')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">CEP</label>
            <input
              {...register('cep')}
              onBlur={(e) => buscarCep(e.target.value)}
              placeholder="00000-000"
              className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {buscandoCep && <p className="text-xs text-muted-foreground mt-1">Buscando endereço...</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Endereço</label>
            <input {...register('endereco')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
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

export default function Clientes() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [busca, setBusca] = useState('')
  const [modal, setModal] = useState<{ aberto: boolean; cliente?: Cliente }>({ aberto: false })

  const { data, isLoading } = useQuery({
    queryKey: ['clientes', busca],
    queryFn: () => api.get('/clientes', { params: { busca } }).then(r => r.data),
  })

  const excluir = useMutation({
    mutationFn: (id: string) => api.delete(`/clientes/${id}`),
    onSuccess: () => { toast.success('Cliente excluído'); qc.invalidateQueries({ queryKey: ['clientes'] }) },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Erro ao excluir'),
  })

  const clientes: Cliente[] = Array.isArray(data) ? data : []

  return (
    <div>
      <PageHeader
        titulo="Clientes"
        acao={
          <button onClick={() => setModal({ aberto: true })} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 flex items-center gap-2">
            + Novo Cliente
          </button>
        }
      />

      <div className="mb-4 max-w-sm">
        <SearchInput placeholder="Buscar por nome, CPF ou telefone..." onBusca={setBusca} />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-muted animate-pulse rounded" />)}
        </div>
      ) : !clientes.length ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="text-4xl mb-3">👥</div>
          <p>Nenhum cliente encontrado</p>
          <button onClick={() => setModal({ aberto: true })} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
            Cadastrar primeiro cliente
          </button>
        </div>
      ) : (
        <div className="rounded-lg border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Nome</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Telefone</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Email</th>
                <th className="px-4 py-3 text-center font-medium text-muted-foreground hidden lg:table-cell">Veículos</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Ações</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((c) => (
                <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <button onClick={() => navigate(`/clientes/${c.id}`)} className="font-medium text-blue-600 hover:underline text-left">
                      {c.nome}
                    </button>
                    {c.cpf && <div className="text-xs text-muted-foreground">{c.cpf}</div>}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">{c.telefone}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{c.email ?? '—'}</td>
                  <td className="px-4 py-3 text-center hidden lg:table-cell">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700">
                      {c._count.veiculos} veículo{c._count.veiculos !== 1 ? 's' : ''}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => setModal({ aberto: true, cliente: c })} className="text-xs px-2 py-1 border rounded hover:bg-slate-50">Editar</button>
                      <button
                        onClick={() => { if (confirm('Excluir cliente?')) excluir.mutate(c.id) }}
                        className="text-xs px-2 py-1 border border-red-200 text-red-600 rounded hover:bg-red-50"
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal.aberto && <Modal onClose={() => setModal({ aberto: false })} inicial={modal.cliente} />}
    </div>
  )
}
