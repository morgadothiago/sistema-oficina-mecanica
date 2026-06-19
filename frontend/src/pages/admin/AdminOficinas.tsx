import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { api, extrairErro } from '../../services/api'

// ─── Interfaces ───────────────────────────────────────────────────────────────
interface Oficina {
  id: string
  nome: string
  cnpj: string | null
  telefone: string | null
  ativa: boolean
  plano: string
  maxUsuarios: number
  criadoEm: string
  _count: { perfis: number; clientes: number; ordens: number }
}

// ─── Plano badge config ───────────────────────────────────────────────────────
const PLANO_BADGE: Record<string, { label: string; className: string }> = {
  trial:        { label: 'Trial',        className: 'bg-slate-500/15 text-slate-400 border-slate-500/20' },
  starter:      { label: 'Starter',      className: 'bg-blue-500/15 text-blue-400 border-blue-500/20' },
  profissional: { label: 'Profissional', className: 'bg-amber-500/15 text-amber-400 border-amber-500/20' },
  empresarial:  { label: 'Empresarial',  className: 'bg-purple-500/15 text-purple-400 border-purple-500/20' },
}

function PlanoBadge({ plano }: { plano: string }) {
  const cfg = PLANO_BADGE[plano] ?? PLANO_BADGE.trial
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${cfg.className}`}>
      {cfg.label}
    </span>
  )
}

// ─── Schema modal ativar plano ────────────────────────────────────────────────
const schemaPlano = z.object({
  plano: z.enum(['starter', 'profissional', 'empresarial'], {
    required_error: 'Selecione um plano',
  }),
})
type PlanoForm = z.infer<typeof schemaPlano>

const PLANOS_OPCOES = [
  { value: 'starter',      label: 'Starter — R$ 97/mês (2 usuários)' },
  { value: 'profissional', label: 'Profissional — R$ 197/mês (5 usuários)' },
  { value: 'empresarial',  label: 'Empresarial — R$ 397/mês (ilimitado)' },
]

// ─── Modal Ativar Plano ───────────────────────────────────────────────────────
function ModalAtivarPlano({
  oficina,
  onClose,
  onSuccess,
}: {
  oficina: Oficina
  onClose: () => void
  onSuccess: () => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PlanoForm>({ resolver: zodResolver(schemaPlano) })

  const onSubmit = async (data: PlanoForm) => {
    try {
      await api.patch(`/admin/oficinas/${oficina.id}/plano`, { plano: data.plano })
      toast.success('Plano ativado com sucesso')
      onSuccess()
      onClose()
    } catch (e) {
      toast.error(extrairErro(e))
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700/60 rounded-xl shadow-2xl w-full max-w-md p-6">
        <h2 className="text-base font-bold text-white mb-1">Ativar Plano</h2>
        <p className="text-slate-400 text-sm mb-5">
          Oficina: <span className="text-white font-medium">{oficina.nome}</span>
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5">
              Plano
            </label>
            <select
              {...register('plano')}
              className="w-full bg-slate-800/60 border border-slate-700/60 text-white text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50"
            >
              <option value="">Selecione...</option>
              {PLANOS_OPCOES.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            {errors.plano && (
              <p className="text-red-400 text-xs mt-1">{errors.plano.message}</p>
            )}
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-400 hover:text-white border border-slate-700 rounded-lg hover:border-slate-600 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-bold bg-amber-500 hover:bg-amber-400 text-black rounded-lg disabled:opacity-50 transition-colors"
            >
              {isSubmitting ? 'Ativando...' : 'Confirmar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function AdminOficinas() {
  const [oficinas, setOficinas] = useState<Oficina[]>([])
  const [carregando, setCarregando] = useState(true)
  const [modalCriar, setModalCriar] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<Oficina | null>(null)
  const [confirmInput, setConfirmInput] = useState('')
  const [nomeNova, setNomeNova] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [excluindo, setExcluindo] = useState(false)
  const [modalPlano, setModalPlano] = useState<Oficina | null>(null)

  const carregar = () => {
    setCarregando(true)
    api.get('/admin/oficinas').then(r => setOficinas(r.data)).finally(() => setCarregando(false))
  }

  useEffect(() => { carregar() }, [])

  const toggleAtiva = async (oficina: Oficina) => {
    try {
      await api.patch(`/admin/oficinas/${oficina.id}`, { ativa: !oficina.ativa })
      toast.success(oficina.ativa ? 'Oficina bloqueada' : 'Oficina desbloqueada')
      carregar()
    } catch (e) {
      toast.error(extrairErro(e))
    }
  }

  const criarOficina = async () => {
    if (!nomeNova.trim()) return
    setSalvando(true)
    try {
      await api.post('/admin/oficinas', { nome: nomeNova.trim() })
      toast.success('Tenant criado com sucesso')
      setNomeNova('')
      setModalCriar(false)
      carregar()
    } catch (e) {
      toast.error(extrairErro(e))
    } finally {
      setSalvando(false)
    }
  }

  const excluirOficina = async () => {
    if (!confirmDelete || confirmInput !== confirmDelete.nome) return
    setExcluindo(true)
    try {
      await api.delete(`/admin/oficinas/${confirmDelete.id}`)
      toast.success('Tenant excluído permanentemente')
      setConfirmDelete(null)
      setConfirmInput('')
      carregar()
    } catch (e) {
      toast.error(extrairErro(e))
    } finally {
      setExcluindo(false)
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Oficinas / Tenants</h1>
          <p className="text-slate-500 text-sm mt-1">{oficinas.length} tenants cadastrados</p>
        </div>
        <button
          onClick={() => setModalCriar(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
        >
          + Novo Tenant
        </button>
      </div>

      {carregando ? (
        <div className="text-slate-400">Carregando...</div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Oficina</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Plano</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Usuários</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Clientes</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Ordens</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {oficinas.map(o => (
                <tr key={o.id} className={`hover:bg-slate-50 ${!o.ativa ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{o.nome}</div>
                    <div className="text-xs text-slate-400 font-mono">{o.id}</div>
                  </td>
                  <td className="px-4 py-3">
                    <PlanoBadge plano={o.plano ?? 'trial'} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {o._count.perfis}
                    {o.maxUsuarios ? <span className="text-slate-400">/{o.maxUsuarios}</span> : null}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{o._count.clientes}</td>
                  <td className="px-4 py-3 text-slate-600">{o._count.ordens}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${o.ativa ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {o.ativa ? 'Ativo' : 'Bloqueado'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => setModalPlano(o)}
                        className="text-xs px-3 py-1 rounded border border-amber-300 text-amber-600 hover:bg-amber-50 font-medium"
                      >
                        Ativar Plano
                      </button>
                      <button
                        onClick={() => toggleAtiva(o)}
                        className={`text-xs px-3 py-1 rounded border font-medium ${o.ativa ? 'border-slate-300 text-slate-600 hover:bg-slate-50' : 'border-green-300 text-green-600 hover:bg-green-50'}`}
                      >
                        {o.ativa ? 'Bloquear' : 'Desbloquear'}
                      </button>
                      <button
                        onClick={() => { setConfirmDelete(o); setConfirmInput('') }}
                        className="text-xs px-3 py-1 rounded border border-red-300 text-red-600 hover:bg-red-50 font-medium"
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {oficinas.length === 0 && (
            <div className="text-center py-12 text-slate-400">Nenhum tenant cadastrado</div>
          )}
        </div>
      )}

      {/* Modal Ativar Plano */}
      {modalPlano && (
        <ModalAtivarPlano
          oficina={modalPlano}
          onClose={() => setModalPlano(null)}
          onSuccess={carregar}
        />
      )}

      {/* Modal Criar Tenant */}
      {modalCriar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-1">Novo Tenant</h2>
            <p className="text-slate-500 text-sm mb-4">
              Cria uma oficina vazia. O administrador da oficina deve fazer login e acessar <code className="bg-slate-100 px-1 rounded">/setup</code> para configurar a conta.
            </p>
            <div className="mb-4">
              <label className="text-sm font-medium text-slate-700 block mb-1">Nome da Oficina</label>
              <input
                autoFocus
                value={nomeNova}
                onChange={e => setNomeNova(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && criarOficina()}
                placeholder="Ex: Oficina do João"
                className="w-full border px-3 py-2 rounded-md text-sm"
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setModalCriar(false)} className="border px-4 py-2 rounded-md text-sm">Cancelar</button>
              <button
                onClick={criarOficina}
                disabled={salvando || !nomeNova.trim()}
                className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {salvando ? 'Criando...' : 'Criar Tenant'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmar Exclusão */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 bg-red-100 rounded-full flex items-center justify-center text-red-600 text-xl shrink-0">⚠️</div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Excluir Tenant</h2>
                <p className="text-slate-500 text-sm">Esta ação é irreversível</p>
              </div>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-sm text-red-700">
              Serão excluídos permanentemente: todos os clientes, veículos, ordens, peças, caixas, usuários e dados da oficina <strong>{confirmDelete.nome}</strong>.
            </div>
            <div className="mb-4">
              <label className="text-sm font-medium text-slate-700 block mb-1">
                Digite <strong>{confirmDelete.nome}</strong> para confirmar:
              </label>
              <input
                autoFocus
                value={confirmInput}
                onChange={e => setConfirmInput(e.target.value)}
                placeholder={confirmDelete.nome}
                className="w-full border px-3 py-2 rounded-md text-sm"
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => { setConfirmDelete(null); setConfirmInput('') }}
                className="border px-4 py-2 rounded-md text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={excluirOficina}
                disabled={excluindo || confirmInput !== confirmDelete.nome}
                className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700 disabled:opacity-50"
              >
                {excluindo ? 'Excluindo...' : 'Excluir Permanentemente'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
