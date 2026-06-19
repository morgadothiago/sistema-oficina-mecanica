import { useEffect, useState } from 'react'
import { api } from '../../services/api'

interface Stats {
  totalOficinas: number
  oficinasAtivas: number
  totalUsuarios: number
  totalOrdens: number
  totalClientes: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data)).finally(() => setCarregando(false))
  }, [])

  const cards = stats ? [
    { label: 'Oficinas ativas', valor: stats.oficinasAtivas, total: stats.totalOficinas, cor: 'bg-blue-50 text-blue-700' },
    { label: 'Usuários', valor: stats.totalUsuarios, cor: 'bg-green-50 text-green-700' },
    { label: 'Ordens de Serviço', valor: stats.totalOrdens, cor: 'bg-amber-50 text-amber-700' },
    { label: 'Clientes', valor: stats.totalClientes, cor: 'bg-purple-50 text-purple-700' },
  ] : []

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Painel SaaS</h1>
        <p className="text-slate-500 text-sm mt-1">Visão geral de toda a plataforma</p>
      </div>

      {carregando ? (
        <div className="text-slate-400">Carregando...</div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map(c => (
            <div key={c.label} className={`rounded-xl p-5 ${c.cor}`}>
              <div className="text-3xl font-bold">{c.valor}</div>
              {c.total !== undefined && <div className="text-xs opacity-70">de {c.total} totais</div>}
              <div className="text-sm font-medium mt-1">{c.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
