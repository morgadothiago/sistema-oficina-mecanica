import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import AppShell from './components/layout/AppShell'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Clientes from './pages/Clientes'
import ClienteDetalhe from './pages/ClienteDetalhe'
import Veiculos from './pages/Veiculos'
import Ordens from './pages/Ordens'
import OrdemNova from './pages/OrdemNova'
import OrdemDetalhe from './pages/OrdemDetalhe'
import Estoque from './pages/Estoque'
import Financeiro from './pages/Financeiro'
import Caixa from './pages/Caixa'

function RotaProtegida({ children }: { children: React.ReactNode }) {
  const { sessao, carregando } = useAuth()
  if (carregando) return <div className="flex items-center justify-center h-screen">Carregando...</div>
  if (!sessao) return <Navigate to="/login" replace />
  return <>{children}</>
}

function RotaAdmin({ children }: { children: React.ReactNode }) {
  const { papel, carregando } = useAuth()
  if (carregando) return <div className="flex items-center justify-center h-screen">Carregando...</div>
  if (papel !== 'admin') return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <RotaProtegida>
            <AppShell />
          </RotaProtegida>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="clientes" element={<Clientes />} />
        <Route path="clientes/:id" element={<ClienteDetalhe />} />
        <Route path="veiculos" element={<Veiculos />} />
        <Route path="ordens" element={<Ordens />} />
        <Route path="ordens/nova" element={<OrdemNova />} />
        <Route path="ordens/:id" element={<OrdemDetalhe />} />
        <Route path="estoque" element={<Estoque />} />
        <Route
          path="financeiro"
          element={<RotaAdmin><Financeiro /></RotaAdmin>}
        />
        <Route
          path="financeiro/caixa"
          element={<RotaAdmin><Caixa /></RotaAdmin>}
        />
      </Route>
    </Routes>
  )
}
