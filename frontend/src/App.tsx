import { useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import AppShell from './components/layout/AppShell'
import AdminShell from './components/layout/AdminShell'
import Login from './pages/Login'
import Setup from './pages/Setup'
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
import Configuracoes from './pages/Configuracoes'
import Orcamentos from './pages/Orcamentos'
import OrcamentoNovo from './pages/OrcamentoNovo'
import OrcamentoDetalhe from './pages/OrcamentoDetalhe'
import VeiculoDetalhe from './pages/VeiculoDetalhe'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminOficinas from './pages/admin/AdminOficinas'
import AdminUsuarios from './pages/admin/AdminUsuarios'
import Landing from './pages/Landing'
import Cadastro from './pages/Cadastro'
import VerificarEmail from './pages/VerificarEmail'
import TrialExpirado from './pages/TrialExpirado'
import AceitarConvite from './pages/AceitarConvite'

function Carregando() {
  return <div className="flex items-center justify-center h-screen text-slate-400 text-sm">Carregando...</div>
}

// Imperative role-based redirect — runs after auth state is resolved
function RoleRedirect() {
  const { papel, carregando, sessao, semOficina } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (carregando || !sessao) return

    const path = location.pathname

    if (papel === 'super_admin') {
      if (!path.startsWith('/admin')) {
        navigate('/admin', { replace: true })
      }
      return
    }

    if (semOficina) {
      if (path !== '/setup') navigate('/setup', { replace: true })
      return
    }

    // admin/atendente on admin routes → push back to /
    if (path.startsWith('/admin')) {
      navigate('/', { replace: true })
    }
  }, [papel, carregando, sessao, semOficina, location.pathname])

  return null
}

function Carregamento() {
  const { carregando } = useAuth()
  if (!carregando) return null
  return <div className="fixed inset-0 bg-white flex items-center justify-center z-[9999] text-slate-400 text-sm">Carregando...</div>
}

export default function App() {
  const { sessao, carregando, papel, semOficina } = useAuth()

  // Show global loading overlay until auth resolves
  if (carregando) return <Carregando />

  return (
    <>
      <RoleRedirect />
      <Routes>
        {/* Landing page pública */}
        <Route
          path="/landing"
          element={<Landing />}
        />

        {/* Trial expirado — sempre acessível quando autenticado */}
        <Route path="/trial-expirado" element={<TrialExpirado />} />

        {/* Verificação de email — sempre público */}
        <Route path="/verificar-email" element={<VerificarEmail />} />

        {/* Aceitar convite — sempre público */}
        <Route path="/aceitar-convite/:token" element={<AceitarConvite />} />

        {/* Cadastro — só para não autenticados */}
        <Route
          path="/cadastro"
          element={!sessao ? <Cadastro /> : <Navigate to={papel === 'super_admin' ? '/admin' : semOficina ? '/setup' : '/'} replace />}
        />

        {/* Público */}
        <Route
          path="/login"
          element={!sessao ? <Login /> : <Navigate to={papel === 'super_admin' ? '/admin' : semOficina ? '/setup' : '/'} replace />}
        />

        {/* Onboarding */}
        <Route
          path="/setup"
          element={!sessao ? <Navigate to="/login" replace /> : semOficina && papel !== 'super_admin' ? <Setup /> : <Navigate to={papel === 'super_admin' ? '/admin' : '/'} replace />}
        />

        {/* Painel Super Admin */}
        <Route
          path="/admin"
          element={papel === 'super_admin' ? <AdminShell /> : <Navigate to="/" replace />}
        >
          <Route index element={<AdminDashboard />} />
          <Route path="oficinas" element={<AdminOficinas />} />
          <Route path="usuarios" element={<AdminUsuarios />} />
        </Route>

        {/* Painel Oficina (admin + atendente) */}
        <Route
          path="/"
          element={
            !sessao ? <Landing />
            : papel === 'super_admin' ? <Navigate to="/admin" replace />
            : semOficina ? <Navigate to="/setup" replace />
            : <AppShell />
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="clientes" element={<Clientes />} />
          <Route path="clientes/:id" element={<ClienteDetalhe />} />
          <Route path="veiculos" element={<Veiculos />} />
          <Route path="veiculos/:id" element={<VeiculoDetalhe />} />
          <Route path="orcamentos" element={<Orcamentos />} />
          <Route path="orcamentos/novo" element={<OrcamentoNovo />} />
          <Route path="orcamentos/:id" element={<OrcamentoDetalhe />} />
          <Route path="ordens" element={<Ordens />} />
          <Route path="ordens/nova" element={<OrdemNova />} />
          <Route path="ordens/:id" element={<OrdemDetalhe />} />
          <Route path="estoque" element={<Estoque />} />
          <Route path="financeiro" element={papel === 'admin' ? <Financeiro /> : <Navigate to="/" replace />} />
          <Route path="financeiro/caixa" element={papel === 'admin' ? <Caixa /> : <Navigate to="/" replace />} />
          <Route path="configuracoes" element={papel === 'admin' ? <Configuracoes /> : <Navigate to="/" replace />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
