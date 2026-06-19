import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

export interface Branding {
  nome: string
  corPrimaria: string
  corSecundaria: string
  logoUrl: string | null
}

const DEFAULTS: Branding = {
  nome: 'Oficina Pro',
  corPrimaria: '#3b82f6',
  corSecundaria: '#1e40af',
  logoUrl: null,
}

const BrandingContext = createContext<Branding>(DEFAULTS)

function applyCSS(branding: Branding) {
  const r = document.documentElement
  r.style.setProperty('--brand-primary', branding.corPrimaria)
  r.style.setProperty('--brand-secondary', branding.corSecundaria)
  // Also update Tailwind CSS vars if using shadcn/ui
  r.style.setProperty('--primary', hexToHsl(branding.corPrimaria))
  r.style.setProperty('--primary-foreground', '0 0% 100%')
}

// Convert hex to HSL string for shadcn/ui CSS vars
function hexToHsl(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`
}

export function BrandingProvider({ children }: { children: React.ReactNode }) {
  const { sessao, papel, semOficina, carregando } = useAuth()
  const [branding, setBranding] = useState<Branding>(DEFAULTS)

  useEffect(() => {
    // Wait until auth is fully resolved before fetching
    if (carregando) return
    // Only fetch for tenant users (not super_admin, not unauthenticated)
    if (!sessao || papel === 'super_admin' || semOficina) {
      applyCSS(DEFAULTS)
      setBranding(DEFAULTS)
      return
    }
    api.get('/oficinas/me').then(r => {
      const data = r.data
      const b: Branding = {
        nome: data.nome ?? DEFAULTS.nome,
        corPrimaria: data.corPrimaria ?? DEFAULTS.corPrimaria,
        corSecundaria: data.corSecundaria ?? DEFAULTS.corSecundaria,
        logoUrl: data.logoUrl ?? null,
      }
      setBranding(b)
      applyCSS(b)
    }).catch(() => {
      applyCSS(DEFAULTS)
    })
  }, [sessao, papel, semOficina, carregando])

  return (
    <BrandingContext.Provider value={branding}>
      {children}
    </BrandingContext.Provider>
  )
}

export const useBranding = () => useContext(BrandingContext)
