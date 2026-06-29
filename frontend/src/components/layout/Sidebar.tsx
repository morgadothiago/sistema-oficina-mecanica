import { NavLink } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { useBranding } from '../../contexts/BrandingContext'

interface Props {
  aberta: boolean
  onFechar: () => void
}

const itensAdmin = [
  { path: '/', label: 'Dashboard', icon: '🏠' },
  { path: '/ordens', label: 'Ordens', icon: '📋' },
  { path: '/orcamentos', label: 'Orçamentos', icon: '📄' },
  { path: '/clientes', label: 'Clientes', icon: '👥' },
  { path: '/veiculos', label: 'Veículos', icon: '🚗' },
  { path: '/estoque', label: 'Estoque', icon: '📦' },
  { path: '/financeiro', label: 'Financeiro', icon: '💰' },
  { path: '/financeiro/caixa', label: 'Caixa', icon: '💵' },
  { path: '/configuracoes', label: 'Configurações', icon: '⚙️' },
]

const itensAtendente = [
  { path: '/', label: 'Dashboard', icon: '🏠' },
  { path: '/ordens', label: 'Ordens', icon: '📋' },
  { path: '/orcamentos', label: 'Orçamentos', icon: '📄' },
  { path: '/clientes', label: 'Clientes', icon: '👥' },
  { path: '/veiculos', label: 'Veículos', icon: '🚗' },
  { path: '/estoque', label: 'Estoque', icon: '📦' },
]

export default function Sidebar({ aberta, onFechar }: Props) {
  const { papel } = useAuth()
  const branding = useBranding()

  const itens = papel === 'admin' ? itensAdmin : itensAtendente

  const conteudo = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 w-60">
      <div className="p-5 border-b border-slate-800 flex items-center gap-3">
        {branding.logoUrl ? (
          <img
            src={branding.logoUrl}
            alt="Logo"
            className="h-9 w-9 rounded-lg object-cover shrink-0"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        ) : (
          <div
            className="h-9 w-9 rounded-lg flex items-center justify-center text-white text-lg font-bold shrink-0"
            style={{ backgroundColor: branding.corPrimaria }}
          >
            {branding.nome.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <div className="text-sm font-bold leading-tight">{branding.nome}</div>
          <div className="text-xs text-slate-400 capitalize">{papel}</div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {itens.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            onClick={onFechar}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-amber-500/15 text-amber-400 font-semibold border border-amber-500/20'
                  : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
              }`
            }
          >
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-800">
        <button
          onClick={() => supabase.auth.signOut()}
          className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 rounded-md"
        >
          Sair
        </button>
      </div>
    </div>
  )

  return (
    <>
      <div className="hidden md:flex">{conteudo}</div>
      {aberta && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={onFechar} />
          <div className="absolute left-0 top-0 h-full">{conteudo}</div>
        </div>
      )}
    </>
  )
}
