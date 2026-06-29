import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'

const schema = z.object({
  email: z.string().email('Email inválido'),
  senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
})

type FormData = z.infer<typeof schema>

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

export default function Login() {
  const [carregando, setCarregando] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setCarregando(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.senha,
    })
    setCarregando(false)
    if (error) {
      toast.error('Email ou senha incorretos')
    }
  }

  const inputClass =
    'w-full px-3.5 py-2.5 bg-slate-700/50 border border-slate-600/60 rounded-lg text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-colors'

  return (
    <div className="min-h-screen flex bg-slate-950">
      {/* Left panel — desktop only */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[300px] bg-amber-500/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="relative max-w-sm text-center">
          <div className="flex items-center justify-center gap-2.5 mb-10">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center font-black text-black text-lg shadow-lg shadow-amber-500/25">O</div>
            <span className="font-black text-2xl text-white">Oficina <span className="text-amber-500">Pro</span></span>
          </div>
          <h2 className="text-3xl font-black text-white mb-4 leading-tight">
            Bem-vindo<br /><span className="text-amber-500">de volta</span>
          </h2>
          <p className="text-slate-400 text-base leading-relaxed mb-10">
            Gerencie sua oficina com total controle — OS, estoque, financeiro e muito mais.
          </p>
          <div className="space-y-3.5 text-left">
            {[
              'Ordens de serviço ilimitadas',
              'Controle de estoque automático',
              'Financeiro e caixa diário',
              'Dashboard com relatórios',
            ].map(item => (
              <div key={item} className="flex items-center gap-3 text-sm text-slate-300">
                <span className="w-5 h-5 bg-amber-500/15 border border-amber-500/30 rounded-full flex items-center justify-center text-amber-400 text-xs font-bold shrink-0">✓</span>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-950">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center font-black text-black text-sm">O</div>
            <span className="font-black text-xl text-white">Oficina <span className="text-amber-500">Pro</span></span>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-8 backdrop-blur-sm shadow-2xl">
            <div className="mb-7">
              <h1 className="text-2xl font-black text-white">Entrar</h1>
              <p className="text-slate-400 text-sm mt-1.5">Acesse sua conta para continuar</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Email</label>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="seu@email.com"
                  className={inputClass}
                />
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Senha</label>
                <input
                  {...register('senha')}
                  type="password"
                  placeholder="••••••••"
                  className={inputClass}
                />
                {errors.senha && <p className="text-red-400 text-xs mt-1">{errors.senha.message}</p>}
              </div>

              <button
                type="submit"
                disabled={carregando}
                className="w-full mt-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold py-3 rounded-xl text-sm transition-all duration-200 hover:scale-[1.01] flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
              >
                {carregando && <Spinner />}
                {carregando ? 'Entrando...' : 'Entrar'}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              Não tem conta?{' '}
              <Link to="/cadastro" className="text-amber-400 hover:text-amber-300 font-medium transition-colors">
                Criar conta grátis
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
