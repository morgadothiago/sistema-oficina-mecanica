import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { api } from '../services/api'

interface ConviteInfo {
  email: string
  papel: string
  nomeOficina: string
  expiresAt: string
  valido: boolean
}

function PapelLabel({ papel }: { papel: string }) {
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
      papel === 'admin'
        ? 'bg-amber-500/15 text-amber-400 border-amber-500/20'
        : 'bg-slate-500/15 text-slate-400 border-slate-500/20'
    }`}>
      {papel === 'admin' ? 'Admin' : 'Atendente'}
    </span>
  )
}

export default function AceitarConvite() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const [convite, setConvite] = useState<ConviteInfo | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    if (!token) { setErro('Link inválido.'); setCarregando(false); return }
    api.get<ConviteInfo>(`/convites/${token}`)
      .then(r => {
        if (!r.data.valido) {
          setErro('Este convite expirou ou já foi utilizado.')
        } else {
          setConvite(r.data)
        }
      })
      .catch(() => setErro('Convite não encontrado ou inválido.'))
      .finally(() => setCarregando(false))
  }, [token])

  const aceitar = () => {
    if (!convite) return
    navigate(`/cadastro?convite=${token}&email=${encodeURIComponent(convite.email)}`)
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[500px] h-[400px] bg-amber-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-9 h-9 bg-amber-500 rounded-xl flex items-center justify-center font-black text-black text-base shadow-lg shadow-amber-500/25">O</div>
          <span className="font-black text-xl text-white">Oficina <span className="text-amber-500">Pro</span></span>
        </div>

        <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-8 backdrop-blur-sm shadow-2xl text-center">
          {carregando && (
            <p className="text-slate-400 text-sm">Verificando convite...</p>
          )}

          {!carregando && erro && (
            <>
              <div className="w-14 h-14 bg-red-500/10 border-2 border-red-500/30 rounded-2xl flex items-center justify-center mx-auto mb-5 text-2xl">❌</div>
              <h1 className="text-xl font-black text-white mb-3">Convite inválido</h1>
              <p className="text-slate-400 text-sm mb-6">{erro}</p>
              <Link to="/cadastro" className="inline-block bg-amber-500 hover:bg-amber-400 text-black font-bold px-6 py-2.5 rounded-xl text-sm transition-colors">
                Criar nova conta
              </Link>
            </>
          )}

          {!carregando && convite && (
            <>
              <div className="w-14 h-14 bg-amber-500/10 border-2 border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto mb-5 text-2xl">🔧</div>
              <p className="text-slate-400 text-sm mb-2">Você foi convidado para</p>
              <h1 className="text-2xl font-black text-white mb-3">{convite.nomeOficina}</h1>

              <div className="flex items-center justify-center gap-2 mb-6">
                <span className="text-slate-400 text-sm">como</span>
                <PapelLabel papel={convite.papel} />
              </div>

              <div className="bg-slate-700/40 border border-slate-600/40 rounded-xl p-3 mb-6 text-sm">
                <span className="text-slate-400">Email: </span>
                <span className="text-white font-medium">{convite.email}</span>
              </div>

              <button
                onClick={aceitar}
                className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3 rounded-xl text-sm transition-all hover:scale-[1.01] shadow-lg shadow-amber-500/20"
              >
                Aceitar convite e criar conta
              </button>

              <p className="text-slate-500 text-xs mt-4">
                Expira em {new Date(convite.expiresAt).toLocaleDateString('pt-BR')}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
