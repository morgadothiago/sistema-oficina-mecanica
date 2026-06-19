import { Outlet, NavLink } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

const itens = [
  { path: '/admin', label: 'Dashboard', icon: '📊' },
  { path: '/admin/oficinas', label: 'Oficinas', icon: '🏢' },
  { path: '/admin/usuarios', label: 'Usuários', icon: '👥' },
]

export default function AdminShell() {
  return (
    <div className="flex h-screen bg-slate-50">
      <aside className="w-56 bg-slate-900 text-slate-100 flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-800">
          <div className="text-xs text-slate-400 uppercase tracking-widest mb-1">SaaS Admin</div>
          <span className="text-base font-bold">Oficina Pro</span>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {itens.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                  isActive ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-300'
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <div className="text-xs text-slate-500 mb-2">Super Admin</div>
          <button
            onClick={() => supabase.auth.signOut()}
            className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 rounded-md"
          >
            Sair
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
