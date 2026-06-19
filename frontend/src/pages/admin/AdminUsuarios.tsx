import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api, extrairErro } from '../../services/api'

interface Perfil {
  id: string
  nome: string
  papel: string
  criadoEm: string
  oficina: { id: string; nome: string } | null
}

const PAPEIS = ['atendente', 'admin', 'super_admin']

export default function AdminUsuarios() {
  const [perfis, setPerfis] = useState<Perfil[]>([])
  const [carregando, setCarregando] = useState(true)

  const carregar = () => {
    api.get('/admin/usuarios').then(r => setPerfis(r.data)).finally(() => setCarregando(false))
  }

  useEffect(() => { carregar() }, [])

  const alterarPapel = async (id: string, papel: string) => {
    try {
      await api.patch(`/admin/usuarios/${id}`, { papel })
      toast.success('Papel atualizado')
      carregar()
    } catch (e) {
      toast.error(extrairErro(e))
    }
  }

  const corPapel = (papel: string) => {
    if (papel === 'super_admin') return 'bg-purple-100 text-purple-700'
    if (papel === 'admin') return 'bg-blue-100 text-blue-700'
    return 'bg-slate-100 text-slate-600'
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Usuários</h1>
        <p className="text-slate-500 text-sm mt-1">Todos os usuários da plataforma</p>
      </div>

      {carregando ? (
        <div className="text-slate-400">Carregando...</div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Usuário</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Oficina</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Papel</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Alterar Papel</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {perfis.map(p => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{p.nome}</div>
                    <div className="text-xs text-slate-400">{p.id}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{p.oficina?.nome ?? <span className="text-slate-400 italic">sem oficina</span>}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${corPapel(p.papel)}`}>
                      {p.papel}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={p.papel}
                      onChange={e => alterarPapel(p.id, e.target.value)}
                      className="border text-xs px-2 py-1 rounded"
                    >
                      {PAPEIS.map(papel => (
                        <option key={papel} value={papel}>{papel}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {perfis.length === 0 && (
            <div className="text-center py-12 text-slate-400">Nenhum usuário encontrado</div>
          )}
        </div>
      )}
    </div>
  )
}
