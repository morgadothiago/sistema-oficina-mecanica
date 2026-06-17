import { createContext, useContext, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { api } from '../services/api'

interface AuthContextType {
  sessao: Session | null
  carregando: boolean
  papel: string | null
}

const AuthContext = createContext<AuthContextType>({ sessao: null, carregando: true, papel: null })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [sessao, setSessao] = useState<Session | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [papel, setPapel] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSessao(session)
      setCarregando(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessao(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!sessao) {
      setPapel(null)
      return
    }
    api.get('/auth/me')
      .then(r => setPapel(r.data.papel))
      .catch(() => setPapel(null))
  }, [sessao])

  return (
    <AuthContext.Provider value={{ sessao, carregando, papel }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
