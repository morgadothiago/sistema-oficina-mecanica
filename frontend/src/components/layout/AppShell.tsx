import { useState } from 'react'
import { Outlet, Link } from 'react-router-dom'
import Sidebar from './Sidebar'
import BottomNav from './BottomNav'
import { useAuth } from '../../hooks/useAuth'

function TrialBanner({ diasRestantes }: { diasRestantes: number }) {
  if (diasRestantes > 7) return null
  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center justify-between gap-4 text-sm">
      <span className="text-amber-400">
        <span className="font-bold">Aviso:</span> Seu trial expira em{' '}
        <span className="font-bold">{diasRestantes} {diasRestantes === 1 ? 'dia' : 'dias'}</span>.
        Assine agora para nao perder o acesso.
      </span>
      <Link
        to="/trial-expirado"
        className="shrink-0 text-xs font-bold text-black bg-amber-500 hover:bg-amber-400 px-3 py-1.5 rounded-lg transition-colors"
      >
        Ver planos
      </Link>
    </div>
  )
}

export default function AppShell() {
  const [sidebarAberta, setSidebarAberta] = useState(false)
  const { diasRestantes, trialStatus } = useAuth()

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950">
      <Sidebar aberta={sidebarAberta} onFechar={() => setSidebarAberta(false)} />
      <div className="flex flex-col flex-1 overflow-hidden">
        {trialStatus === 'ativo' && diasRestantes !== null && (
          <TrialBanner diasRestantes={diasRestantes} />
        )}
        <header className="flex items-center h-14 px-4 border-b border-slate-800 bg-slate-900 md:hidden">
          <button
            aria-label="Abrir menu"
            onClick={() => setSidebarAberta(true)}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            ☰
          </button>
          <div className="ml-3 flex items-center gap-2">
            <div className="w-6 h-6 bg-amber-500 rounded-md flex items-center justify-center font-black text-black text-xs">O</div>
            <span className="font-black text-white">Oficina <span className="text-amber-500">Pro</span></span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-6 pb-20 md:pb-6 bg-slate-950">
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  )
}
