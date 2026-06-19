import { useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'

interface LocationState {
  email?: string
}

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

export default function VerificarEmail() {
  const location = useLocation()
  const state = location.state as LocationState | null
  const email = state?.email ?? ''
  const [reenviando, setReenviando] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  const handleReenviar = async () => {
    if (!email) {
      toast.error('Email não encontrado. Volte ao cadastro.')
      return
    }
    if (cooldown > 0) return
    setReenviando(true)
    const { error } = await supabase.auth.resend({ type: 'signup', email })
    setReenviando(false)
    if (error) {
      if (error.status === 429) {
        toast.error('Muitas tentativas. Aguarde 60 segundos antes de reenviar.')
        setCooldown(60)
        const interval = setInterval(() => {
          setCooldown(prev => {
            if (prev <= 1) { clearInterval(interval); return 0 }
            return prev - 1
          })
        }, 1000)
      } else {
        toast.error('Erro ao reenviar email. Tente novamente.')
      }
    } else {
      toast.success('Email reenviado com sucesso!')
      setCooldown(60)
      const interval = setInterval(() => {
        setCooldown(prev => {
          if (prev <= 1) { clearInterval(interval); return 0 }
          return prev - 1
        })
      }, 1000)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      {/* Background glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[500px] h-[400px] bg-amber-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-9 h-9 bg-amber-500 rounded-xl flex items-center justify-center font-black text-black text-base shadow-lg shadow-amber-500/25">
            O
          </div>
          <span className="font-black text-xl text-white">
            Oficina <span className="text-amber-500">Pro</span>
          </span>
        </div>

        <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-8 backdrop-blur-sm shadow-2xl text-center">
          {/* Email icon */}
          <div className="w-16 h-16 bg-amber-500/10 border-2 border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
            </svg>
          </div>

          <h1 className="text-2xl font-black text-white mb-3">Confirme seu email</h1>

          <p className="text-slate-400 text-sm leading-relaxed mb-2">
            Enviamos um link para
          </p>
          {email && (
            <p className="text-amber-400 font-semibold text-sm mb-4 break-all">
              {email}
            </p>
          )}
          <p className="text-slate-400 text-sm leading-relaxed mb-8">
            Clique no link para ativar sua conta e começar o trial de{' '}
            <span className="text-white font-semibold">14 dias</span>.
          </p>

          {/* Reenviar */}
          <button
            onClick={handleReenviar}
            disabled={reenviando || cooldown > 0}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold py-3 rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 mb-4"
          >
            {reenviando && <Spinner />}
            {reenviando ? 'Reenviando...' : cooldown > 0 ? `Reenviar em ${cooldown}s` : 'Reenviar email'}
          </button>

          <div className="flex items-center justify-center gap-4 text-sm">
            <Link
              to="/login"
              className="text-slate-400 hover:text-white transition-colors"
            >
              Ja confirmei — Fazer login
            </Link>
            <span className="text-slate-700">·</span>
            <Link
              to="/cadastro"
              className="text-slate-400 hover:text-white transition-colors"
            >
              Voltar
            </Link>
          </div>
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">
          Verifique a pasta de spam caso nao encontre o email.
        </p>
      </div>
    </div>
  )
}
