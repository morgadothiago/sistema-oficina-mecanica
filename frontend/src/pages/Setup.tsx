import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { api } from '../services/api'

const schema = z.object({
  nomeUsuario: z.string().min(2, 'Nome deve ter ao menos 2 caracteres'),
  nome: z.string().min(2, 'Nome da oficina deve ter ao menos 2 caracteres'),
  telefone: z.string().optional(),
  endereco: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export default function Setup() {
  const navigate = useNavigate()
  const [carregando, setCarregando] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setCarregando(true)
    try {
      await api.post('/oficinas/setup', data)
      toast.success('Oficina criada! Bem-vindo.')
      navigate('/', { replace: true })
      window.location.reload()
    } catch {
      toast.error('Erro ao criar oficina. Tente novamente.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm border p-8">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🔧</div>
          <h1 className="text-2xl font-bold text-slate-900">Configurar sua Oficina</h1>
          <p className="text-slate-500 text-sm mt-1">Preencha os dados para começar a usar o sistema</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Seu nome</label>
            <input
              {...register('nomeUsuario')}
              placeholder="João Silva"
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.nomeUsuario && <p className="text-red-500 text-xs mt-1">{errors.nomeUsuario.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nome da Oficina</label>
            <input
              {...register('nome')}
              placeholder="Oficina do João"
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.nome && <p className="text-red-500 text-xs mt-1">{errors.nome.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Telefone <span className="text-slate-400">(opcional)</span></label>
            <input
              {...register('telefone')}
              placeholder="(11) 99999-9999"
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Endereço <span className="text-slate-400">(opcional)</span></label>
            <input
              {...register('endereco')}
              placeholder="Rua das Flores, 123"
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={carregando}
            className="w-full bg-blue-600 text-white py-2.5 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors mt-2"
          >
            {carregando ? 'Criando...' : 'Criar Oficina'}
          </button>
        </form>
      </div>
    </div>
  )
}
