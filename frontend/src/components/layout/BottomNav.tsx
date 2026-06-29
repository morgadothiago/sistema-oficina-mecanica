import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const itensAdmin = [
  { path: '/', label: 'Home', icon: '🏠' },
  { path: '/ordens', label: 'OS', icon: '📋' },
  { path: '/clientes', label: 'Clientes', icon: '👥' },
  { path: '/estoque', label: 'Estoque', icon: '📦' },
  { path: '/financeiro', label: 'Financeiro', icon: '💰' },
]

const itensAtendente = [
  { path: '/', label: 'Home', icon: '🏠' },
  { path: '/ordens', label: 'OS', icon: '📋' },
  { path: '/clientes', label: 'Clientes', icon: '👥' },
  { path: '/veiculos', label: 'Veículos', icon: '🚗' },
  { path: '/estoque', label: 'Estoque', icon: '📦' },
]

export default function BottomNav() {
  const { papel } = useAuth()
  const itens = papel === 'admin' ? itensAdmin : itensAtendente

  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t bg-background flex md:hidden z-40">
      {itens.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center py-2 text-xs ${
              isActive ? 'text-primary' : 'text-muted-foreground'
            }`
          }
        >
          <span aria-hidden="true" className="text-lg">{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
