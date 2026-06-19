import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { api } from '../services/api'

interface AuthContextType {
  sessao: Session | null
  carregando: boolean
  papel: string | null
  oficinaId: string | null
  semOficina: boolean
  trialStatus: 'ativo' | 'expirado' | 'convertido' | null
  trialFim: string | null
  diasRestantes: number | null
  trialExpirado: boolean
}

const AuthContext = createContext<AuthContextType>({
  sessao: null,
  carregando: true,
  papel: null,
  oficinaId: null,
  semOficina: false,
  trialStatus: null,
  trialFim: null,
  diasRestantes: null,
  trialExpirado: false,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [sessao, setSessao] = useState<Session | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [papel, setPapel] = useState<string | null>(null)
  const [oficinaId, setOficinaId] = useState<string | null>(null)
  const [semOficina, setSemOficina] = useState(false)
  const [trialStatus, setTrialStatus] = useState<'ativo' | 'expirado' | 'convertido' | null>(null)
  const [trialFim, setTrialFim] = useState<string | null>(null)
  const [diasRestantes, setDiasRestantes] = useState<number | null>(null)
  const initialized = useRef(false)

  const carregarPerfil = async (session: Session | null) => {
    if (!session) {
      setPapel(null)
      setOficinaId(null)
      setSemOficina(false)
      setTrialStatus(null)
      setTrialFim(null)
      setDiasRestantes(null)
      setCarregando(false)
      return
    }
    try {
      const r = await api.get('/auth/me')
      setPapel(r.data.papel ?? null)
      setOficinaId(r.data.oficinaId ?? null)
      setSemOficina(!r.data.oficinaId)
      if (r.data.trial) {
        setTrialStatus(r.data.trial.status ?? null)
        setTrialFim(r.data.trial.fim ?? null)
        setDiasRestantes(r.data.trial.diasRestantes ?? null)
      } else {
        setTrialStatus(null)
        setTrialFim(null)
        setDiasRestantes(null)
      }
    } catch {
      setPapel(null)
      setOficinaId(null)
      setSemOficina(false)
      setTrialStatus(null)
      setTrialFim(null)
      setDiasRestantes(null)
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    // onAuthStateChange fires INITIAL_SESSION on subscribe — use that as single source of truth
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessao(session)
      if (!initialized.current) {
        // First event: just load perfil, carregando already true
        initialized.current = true
      } else {
        // Subsequent events (login/logout): reset state while loading
        setCarregando(true)
        setPapel(null)
      }
      carregarPerfil(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  const trialExpirado = trialStatus === 'expirado'

  return (
    <AuthContext.Provider value={{ sessao, carregando, papel, oficinaId, semOficina, trialStatus, trialFim, diasRestantes, trialExpirado }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
