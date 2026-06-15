import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { api } from '../services/api'
import PageHeader from '../components/features/PageHeader'

const schema = z.object({
  clienteId: z.string().min(1, 'Selecione um cliente'),
  veiculoId: z.string().min(1, 'Selecione um veículo'),
  descricaoProblema: z.string().min(5, 'Descreva o problema (mín. 5 caracteres)'),
  observacoes: z.string().optional(),
  kmEntrada: z.coerce.number().int().optional(),
  prazoEstimado: z.string().optional(),
})
type FormData = z.infer<typeof schema>

interface Cliente { id: string; nome: string }
interface Veiculo { id: string; placa: string; marca: string; modelo: string; ano: number }

export default function OrdemNova() {
  const navigate = useNavigate()
  const [clienteSelecionado, setClienteSelecionado] = useState('')

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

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
    mutationFn: (data: FormData) => api.post('/ordens', {
      veiculoId: data.veiculoId,
      descricaoProblema: data.descricaoProblema,
      observacoes: data.observacoes,
      kmEntrada: data.kmEntrada || undefined,
      prazoEstimado: data.prazoEstimado || undefined,
    }).then(r => r.data),
    onSuccess: (os) => {
      toast.success(`OS ${os.numeroFormatado} criada!`)
      navigate(`/ordens/${os.id}`)
    },
    onError: () => toast.error('Erro ao criar OS'),
  })

  return (
    <div className="max-w-2xl">
      <PageHeader titulo="Nova Ordem de Serviço" breadcrumb={['Ordens', 'Nova OS']} />

      <form onSubmit={handleSubmit(d => criar.mutate(d))} className="space-y-6">
        <div className="rounded-lg border bg-card p-6 space-y-4">
          <h2 className="font-semibold text-slate-900 border-b pb-2">Veículo</h2>

          <div>
            <label className="text-sm font-medium text-slate-700">Cliente *</label>
            <select
              {...register('clienteId')}
              onChange={(e) => { setValue('clienteId', e.target.value); setValue('veiculoId', ''); setClienteSelecionado(e.target.value) }}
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
            {clienteId && !veiculos.length && (
              <p className="text-amber-600 text-xs mt-1">Este cliente não possui veículos cadastrados</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700">KM de entrada</label>
              <input {...register('kmEntrada')} type="number" placeholder="Ex: 45000" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Prazo estimado</label>
              <input {...register('prazoEstimado')} type="date" className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6 space-y-4">
          <h2 className="font-semibold text-slate-900 border-b pb-2">Problema</h2>
          <div>
            <label className="text-sm font-medium text-slate-700">Descrição do problema *</label>
            <textarea {...register('descricaoProblema')} rows={3} placeholder="Descreva o problema relatado pelo cliente..." className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            {errors.descricaoProblema && <p className="text-red-500 text-xs mt-1">{errors.descricaoProblema.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Observações internas</label>
            <textarea {...register('observacoes')} rows={2} placeholder="Observações para a equipe..." className="mt-1 w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/ordens')} className="flex-1 px-4 py-2.5 border rounded-md text-sm hover:bg-slate-50">Cancelar</button>
          <button type="submit" disabled={criar.isPending} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-50">
            {criar.isPending ? 'Criando...' : 'Criar Ordem de Serviço'}
          </button>
        </div>
      </form>
    </div>
  )
}
