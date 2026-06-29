import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { api } from '../services/api'
import PageHeader from '../components/features/PageHeader'
import SearchInput from '../components/features/SearchInput'

const schema = z.object({
  placa: z.string().min(7, 'Placa inválida').max(8),
  marca: z.string().min(1, 'Marca obrigatória'),
  modelo: z.string().min(1, 'Modelo obrigatório'),
  ano: z.coerce.number().int().min(1900).max(new Date().getFullYear() + 1),
  cor: z.string().optional(),
  km: z.coerce.number().int().optional(),
  clienteId: z.string().min(1, 'Cliente obrigatório'),
})
type FormData = z.infer<typeof schema>

interface Veiculo {
  id: string
  placa: string
  marca: string
  modelo: string
  ano: number
  cor?: string
  km?: number
  cliente: { id: string; nome: string }
  _count: { ordens: number }
}

interface Cliente { id: string; nome: string }

const clienteSchema = z.object({
  nome: z.string().min(2, 'Nome obrigatório'),
  telefone: z.string().min(10, 'Telefone inválido'),
  email: z.string().email().optional().or(z.literal('')),
})
type ClienteForm = z.infer<typeof clienteSchema>

function ModalNovoCliente({ onClose, onCriado }: { onClose: () => void; onCriado: (cliente: Cliente) => void }) {
  const qc = useQueryClient()
  const { register, handleSubmit, formState: { errors } } = useForm<ClienteForm>({ resolver: zodResolver(clienteSchema) })

  const criar = useMutation({
    mutationFn: (data: ClienteForm) => api.post('/clientes', data).then(r => r.data),
    onSuccess: (cliente) => {
      toast.success('Cliente cadastrado!')
      qc.invalidateQueries({ queryKey: ['clientes-select'] })
      onCriado(cliente)
      onClose()
    },
    onError: () => toast.error('Erro ao cadastrar cliente'),
  })

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-white rounded-lg p-6 w-full max-w-sm mx-4 shadow-2xl">
        <h2 className="text-lg font-semibold mb-4">Novo Cliente</h2>
        <form onSubmit={handleSubmit(d => criar.mutate(d))} className="space-y-3">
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
          <div>
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input {...register('email')} type="email" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border rounded-md text-sm hover:bg-slate-50">Cancelar</button>
            <button type="submit" disabled={criar.isPending} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-50">
              {criar.isPending ? 'Salvando...' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Modal({ onClose, inicial }: { onClose: () => void; inicial?: Veiculo }) {
  const qc = useQueryClient()
  const [modalCliente, setModalCliente] = useState(false)
  const { data: clientesData, refetch } = useQuery({ queryKey: ['clientes-select'], queryFn: () => api.get('/clientes', { params: { por_pagina: 100 } }).then(r => r.data) })
  const clientes: Cliente[] = clientesData?.clientes ?? []

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: inicial ? { placa: inicial.placa, marca: inicial.marca, modelo: inicial.modelo, ano: inicial.ano, cor: inicial.cor, km: inicial.km, clienteId: inicial.cliente.id } : {},
  })

  const salvar = useMutation({
    mutationFn: (data: FormData) => inicial
      ? api.put(`/veiculos/${inicial.id}`, data).then(r => r.data)
      : api.post('/veiculos', data).then(r => r.data),
    onSuccess: () => { toast.success(inicial ? 'Veículo atualizado!' : 'Veículo cadastrado!'); qc.invalidateQueries({ queryKey: ['veiculos'] }); onClose() },
    onError: () => toast.error('Erro ao salvar veículo'),
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-lg p-6 w-full max-w-md mx-4 shadow-xl">
        <h2 className="text-lg font-semibold mb-4">{inicial ? 'Editar Veículo' : 'Novo Veículo'}</h2>
        <form onSubmit={handleSubmit(d => salvar.mutate(d))} className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-slate-700">Cliente *</label>
              <button type="button" onClick={() => setModalCliente(true)} className="text-xs text-blue-600 hover:underline">+ Novo cliente</button>
            </div>
            <select {...register('clienteId')} className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Selecione...</option>
              {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
            {errors.clienteId && <p className="text-red-500 text-xs mt-1">{errors.clienteId.message}</p>}
          </div>
          {modalCliente && (
            <ModalNovoCliente
              onClose={() => setModalCliente(false)}
              onCriado={(cliente) => { setValue('clienteId', cliente.id); refetch() }}
            />
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700">Placa *</label>
              <input {...register('placa')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.placa && <p className="text-red-500 text-xs mt-1">{errors.placa.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Ano *</label>
              <input {...register('ano')} type="number" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.ano && <p className="text-red-500 text-xs mt-1">{errors.ano.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700">Marca *</label>
              <input {...register('marca')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.marca && <p className="text-red-500 text-xs mt-1">{errors.marca.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Modelo *</label>
              <input {...register('modelo')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {errors.modelo && <p className="text-red-500 text-xs mt-1">{errors.modelo.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700">Cor</label>
              <input {...register('cor')} className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">KM</label>
              <input {...register('km')} type="number" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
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

export default function Veiculos() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [busca, setBusca] = useState('')
  const [modal, setModal] = useState<{ aberto: boolean; veiculo?: Veiculo }>({ aberto: false })

  const { data: veiculos = [], isLoading } = useQuery<Veiculo[]>({
    queryKey: ['veiculos', busca],
    queryFn: () => api.get('/veiculos', { params: { busca } }).then(r => r.data),
  })

  const excluir = useMutation({
    mutationFn: (id: string) => api.delete(`/veiculos/${id}`),
    onSuccess: () => { toast.success('Veículo excluído'); qc.invalidateQueries({ queryKey: ['veiculos'] }) },
    onError: () => toast.error('Erro ao excluir veículo'),
  })

  return (
    <div>
      <PageHeader
        titulo="Veículos"
        acao={
          <button onClick={() => setModal({ aberto: true })} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
            + Novo Veículo
          </button>
        }
      />
      <div className="mb-4 max-w-sm">
        <SearchInput placeholder="Buscar por placa, marca ou modelo..." onBusca={setBusca} />
      </div>

      {isLoading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-muted animate-pulse rounded" />)}</div>
      ) : !veiculos.length ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="text-4xl mb-3">🚗</div>
          <p>Nenhum veículo encontrado</p>
          <button onClick={() => setModal({ aberto: true })} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
            Cadastrar primeiro veículo
          </button>
        </div>
      ) : (
        <div className="rounded-lg border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Placa</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Veículo</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Cliente</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">KM</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Ações</th>
              </tr>
            </thead>
            <tbody>
              {veiculos.map((v) => (
                <tr key={v.id} onClick={() => navigate(`/veiculos/${v.id}`)} className="border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer">
                  <td className="px-4 py-3 font-mono font-semibold">{v.placa}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{v.marca} {v.modelo}</div>
                    <div className="text-xs text-muted-foreground">{v.ano}{v.cor ? ` · ${v.cor}` : ''}</div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{v.cliente.nome}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{v.km ? `${v.km.toLocaleString()} km` : '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={e => { e.stopPropagation(); setModal({ aberto: true, veiculo: v }) }} className="text-xs px-2 py-1 border rounded hover:bg-slate-50">Editar</button>
                      <button onClick={e => { e.stopPropagation(); if (confirm('Excluir veículo?')) excluir.mutate(v.id) }} className="text-xs px-2 py-1 border border-red-200 text-red-600 rounded hover:bg-red-50">Excluir</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {modal.aberto && <Modal onClose={() => setModal({ aberto: false })} inicial={modal.veiculo} />}
    </div>
  )
}
