import { NavLink } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'

interface Props {
  aberta: boolean
  onFechar: () => void
}

const itens = [
  { path: '/', label: 'Dashboard', icon: '🏠' },
  { path: '/ordens', label: 'Ordens', icon: '📋' },
  { path: '/clientes', label: 'Clientes', icon: '👥' },
  { path: '/veiculos', label: 'Veículos', icon: '🚗' },
  { path: '/estoque', label: 'Estoque', icon: '📦' },
  { path: '/financeiro', label: 'Financeiro', icon: '💰' },
  { path: '/financeiro/caixa', label: 'Caixa', icon: '💵' },
]

export default function Sidebar({ aberta, onFechar }: Props) {
  const { papel } = useAuth()

  const itensVisiveis = papel === 'admin'
    ? itens
    : itens.filter(i => i.path !== '/financeiro' && i.path !== '/financeiro/caixa')

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  const conteudo = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 w-60">
      <div className="p-6 border-b border-slate-800">
        <span className="text-lg font-bold">Oficina Pro</span>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {itensVisiveis.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            onClick={onFechar}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-slate-800 text-slate-300'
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
          onClick={handleLogout}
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
