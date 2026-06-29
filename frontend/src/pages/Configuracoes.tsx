import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { api, extrairErro } from '../services/api'
import { useBranding } from '../contexts/BrandingContext'

// ─── Schemas ──────────────────────────────────────────────────────────────────
const schemaInfo = z.object({
  nome: z.string().min(2, 'Mínimo 2 caracteres'),
  cnpj: z.string().optional(),
  telefone: z.string().optional(),
  endereco: z.string().optional(),
})

const schemaBranding = z.object({
  corPrimaria: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Cor inválida (ex: #3b82f6)'),
  corSecundaria: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Cor inválida (ex: #1e40af)'),
  logoUrl: z.string().url('URL inválida').or(z.literal('')).optional(),
})

const schemaConvite = z.object({
  email: z.string().email('Email inválido'),
  papel: z.enum(['admin', 'atendente'], { required_error: 'Selecione um papel' }),
})

// ─── Types ────────────────────────────────────────────────────────────────────
type InfoForm = z.infer<typeof schemaInfo>
type BrandingForm = z.infer<typeof schemaBranding>
type ConviteForm = z.infer<typeof schemaConvite>
type Aba = 'info' | 'visual' | 'usuarios'

interface UsuarioOficina {
  id: string
  nome: string
  email: string
  papel: string
  criadoEm: string
}

interface MinhaOficina {
  plano: string
  maxUsuarios: number
}

interface ConviteResposta {
  link: string
}

// ─── Subcomponents ────────────────────────────────────────────────────────────
function PapelBadge({ papel }: { papel: string }) {
  const isAdmin = papel === 'admin'
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${
      isAdmin
        ? 'bg-amber-500/15 text-amber-400 border-amber-500/20'
        : 'bg-slate-500/15 text-slate-400 border-slate-500/20'
    }`}>
      {isAdmin ? 'Admin' : 'Atendente'}
    </span>
  )
}

// ─── Aba Usuários ─────────────────────────────────────────────────────────────
function AbaUsuarios() {
  const [usuarios, setUsuarios] = useState<UsuarioOficina[]>([])
  const [oficina, setOficina] = useState<MinhaOficina | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [linkConvite, setLinkConvite] = useState<string | null>(null)
  const [copiado, setCopiado] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ConviteForm>({ resolver: zodResolver(schemaConvite) })

  const carregar = async () => {
    setCarregando(true)
    try {
      const [resOficina, resUsuarios] = await Promise.all([
        api.get<MinhaOficina>('/oficinas/minha'),
        api.get<UsuarioOficina[]>('/admin/usuarios'),
      ])
      setOficina(resOficina.data)
      setUsuarios(resUsuarios.data)
    } catch (e) {
      toast.error(extrairErro(e))
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => { carregar() }, [])

  const enviarConvite = async (data: ConviteForm) => {
    try {
      const res = await api.post<ConviteResposta>('/convites', {
        email: data.email,
        papel: data.papel,
      })
      setLinkConvite(res.data.link)
      reset()
      toast.success('Convite gerado com sucesso!')
    } catch (e: unknown) {
      const erro = (e as { response?: { data?: { error?: string } } })?.response?.data?.error
      if (erro === 'limite_usuarios_atingido') {
        toast.error('Limite de usuários do plano atingido. Faça upgrade.')
      } else if (erro === 'trial') {
        toast.error('Convites disponíveis apenas em planos pagos.')
      } else {
        toast.error(extrairErro(e))
      }
    }
  }

  const copiarLink = async () => {
    if (!linkConvite) return
    try {
      await navigator.clipboard.writeText(linkConvite)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      toast.error('Não foi possível copiar. Copie manualmente.')
    }
  }

  const inputClass =
    'w-full border px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40'

  if (carregando) {
    return <div className="text-slate-400 text-sm py-4">Carregando usuários...</div>
  }

  const maxUsuarios = oficina?.maxUsuarios ?? 0

  return (
    <div className="space-y-6">
      {/* Contador */}
      {oficina && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600 font-medium">Usuários da oficina</span>
          <span className="text-slate-500">
            <span className="font-bold text-slate-800">{usuarios.length}</span>
            {maxUsuarios > 0 && (
              <> de <span className="font-bold text-slate-800">{maxUsuarios}</span></>
            )}
            {maxUsuarios === 0 && ' (ilimitado)'}
          </span>
        </div>
      )}

      {/* Lista */}
      <div className="border rounded-xl overflow-hidden">
        {usuarios.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">Nenhum usuário cadastrado</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Nome</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Email</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Papel</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Desde</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {usuarios.map(u => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{u.nome}</td>
                  <td className="px-4 py-3 text-slate-500">{u.email}</td>
                  <td className="px-4 py-3">
                    <PapelBadge papel={u.papel} />
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">
                    {new Date(u.criadoEm).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Form convite */}
      <div className="border rounded-xl p-5">
        <h3 className="text-base font-semibold text-slate-800 mb-1">Convidar usuário</h3>
        <p className="text-slate-500 text-xs mb-4">
          Um link de convite será gerado. Envie para o usuário completar o cadastro.
        </p>

        <form onSubmit={handleSubmit(enviarConvite)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">Email</label>
              <input
                {...register('email')}
                type="email"
                placeholder="usuario@email.com"
                className={inputClass}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">Papel</label>
              <select {...register('papel')} className={inputClass}>
                <option value="">Selecione...</option>
                <option value="admin">Admin</option>
                <option value="atendente">Atendente</option>
              </select>
              {errors.papel && <p className="text-red-500 text-xs mt-1">{errors.papel.message}</p>}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-amber-500 text-black px-5 py-2 rounded-md text-sm font-bold hover:bg-amber-400 disabled:opacity-50 transition-colors"
            >
              {isSubmitting ? 'Gerando...' : 'Gerar convite'}
            </button>
          </div>
        </form>

        {/* Link gerado */}
        {linkConvite && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700 text-xs font-semibold mb-2 uppercase tracking-wide">
              Link de convite gerado
            </p>
            <div className="flex items-center gap-3">
              <input
                readOnly
                value={linkConvite}
                className="flex-1 border border-green-200 bg-white px-3 py-2 rounded-md text-sm text-slate-700 font-mono text-xs truncate"
              />
              <button
                onClick={copiarLink}
                className="shrink-0 px-3 py-2 text-xs font-semibold border border-green-300 rounded-md text-green-700 hover:bg-green-100 transition-colors"
              >
                {copiado ? 'Copiado!' : 'Copiar link'}
              </button>
            </div>
            <p className="text-green-600 text-xs mt-2">
              Envie este link para o usuário. Ele expira em 7 dias.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Configuracoes() {
  const branding = useBranding()
  const [aba, setAba] = useState<Aba>('info')
  const [salvandoInfo, setSalvandoInfo] = useState(false)
  const [salvandoBranding, setSalvandoBranding] = useState(false)

  const infoForm = useForm<InfoForm>({ resolver: zodResolver(schemaInfo) })
  const brandingForm = useForm<BrandingForm>({
    resolver: zodResolver(schemaBranding),
    defaultValues: { corPrimaria: branding.corPrimaria, corSecundaria: branding.corSecundaria, logoUrl: branding.logoUrl ?? '' },
  })

  useEffect(() => {
    api.get('/oficinas/me').then(r => {
      const d = r.data
      infoForm.reset({ nome: d.nome, cnpj: d.cnpj ?? '', telefone: d.telefone ?? '', endereco: d.endereco ?? '' })
      brandingForm.reset({
        corPrimaria: d.corPrimaria ?? '#3b82f6',
        corSecundaria: d.corSecundaria ?? '#1e40af',
        logoUrl: d.logoUrl ?? '',
      })
    })
  }, [])

  const salvarInfo = async (data: InfoForm) => {
    setSalvandoInfo(true)
    try {
      await api.patch('/oficinas/me', data)
      toast.success('Informações salvas')
    } catch (e) {
      toast.error(extrairErro(e))
    } finally {
      setSalvandoInfo(false)
    }
  }

  const salvarBranding = async (data: BrandingForm) => {
    setSalvandoBranding(true)
    try {
      await api.patch('/oficinas/me/branding', {
        corPrimaria: data.corPrimaria,
        corSecundaria: data.corSecundaria,
        logoUrl: data.logoUrl || null,
      })
      toast.success('Visual salvo! Recarregue para ver as mudanças.')
    } catch (e) {
      toast.error(extrairErro(e))
    } finally {
      setSalvandoBranding(false)
    }
  }

  const corAtual = brandingForm.watch('corPrimaria')
  const logoAtual = brandingForm.watch('logoUrl')

  const ABAS: { key: Aba; label: string }[] = [
    { key: 'info', label: 'Informações' },
    { key: 'visual', label: 'Visual' },
    { key: 'usuarios', label: 'Usuários' },
  ]

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Configurações</h1>
        <p className="text-slate-500 text-sm mt-1">Personalize sua oficina</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-1">
        {ABAS.map(a => (
          <button
            key={a.key}
            onClick={() => setAba(a.key)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors relative ${
              aba === a.key
                ? 'text-slate-900 after:absolute after:bottom-0 after:inset-x-0 after:h-0.5 after:bg-amber-500'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* Aba Informações */}
      {aba === 'info' && (
        <section className="bg-white rounded-xl border p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Informações da Oficina</h2>
          <form onSubmit={infoForm.handleSubmit(salvarInfo)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-slate-700 block mb-1">Nome da Oficina</label>
                <input {...infoForm.register('nome')} className="w-full border px-3 py-2 rounded-md text-sm" />
                {infoForm.formState.errors.nome && <p className="text-red-500 text-xs mt-1">{infoForm.formState.errors.nome.message}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">CNPJ</label>
                <input {...infoForm.register('cnpj')} placeholder="00.000.000/0001-00" className="w-full border px-3 py-2 rounded-md text-sm" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">Telefone</label>
                <input {...infoForm.register('telefone')} placeholder="(11) 99999-9999" className="w-full border px-3 py-2 rounded-md text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-slate-700 block mb-1">Endereço</label>
                <input {...infoForm.register('endereco')} placeholder="Rua das Flores, 123" className="w-full border px-3 py-2 rounded-md text-sm" />
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={salvandoInfo} className="bg-blue-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
                {salvandoInfo ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Aba Visual */}
      {aba === 'visual' && (
        <section className="bg-white rounded-xl border p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-1">Visual & Identidade</h2>
          <p className="text-slate-500 text-xs mb-4">Cores e logo exibidos no painel</p>

          {/* Preview */}
          <div className="mb-6 rounded-xl overflow-hidden border">
            <div className="p-4 flex items-center gap-3" style={{ backgroundColor: corAtual || branding.corPrimaria }}>
              {logoAtual ? (
                <img src={logoAtual} alt="Logo" className="h-10 w-10 rounded-lg object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
              ) : (
                <div className="h-10 w-10 rounded-lg bg-white/20 flex items-center justify-center text-white font-bold text-lg">
                  {infoForm.watch('nome')?.charAt(0)?.toUpperCase() ?? 'O'}
                </div>
              )}
              <div>
                <div className="text-white font-bold text-sm">{infoForm.watch('nome') || 'Nome da Oficina'}</div>
                <div className="text-white/70 text-xs">Admin</div>
              </div>
            </div>
            <div className="p-3 bg-slate-50 text-xs text-slate-400 text-center">Preview da sidebar</div>
          </div>

          <form onSubmit={brandingForm.handleSubmit(salvarBranding)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">Cor Primária</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={brandingForm.watch('corPrimaria') || '#3b82f6'}
                    onChange={e => brandingForm.setValue('corPrimaria', e.target.value)}
                    className="h-10 w-14 border rounded cursor-pointer p-0.5"
                  />
                  <input
                    {...brandingForm.register('corPrimaria')}
                    placeholder="#3b82f6"
                    className="flex-1 border px-3 py-2 rounded-md text-sm font-mono"
                  />
                </div>
                {brandingForm.formState.errors.corPrimaria && <p className="text-red-500 text-xs mt-1">{brandingForm.formState.errors.corPrimaria.message}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1">Cor Secundária</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={brandingForm.watch('corSecundaria') || '#1e40af'}
                    onChange={e => brandingForm.setValue('corSecundaria', e.target.value)}
                    className="h-10 w-14 border rounded cursor-pointer p-0.5"
                  />
                  <input
                    {...brandingForm.register('corSecundaria')}
                    placeholder="#1e40af"
                    className="flex-1 border px-3 py-2 rounded-md text-sm font-mono"
                  />
                </div>
                {brandingForm.formState.errors.corSecundaria && <p className="text-red-500 text-xs mt-1">{brandingForm.formState.errors.corSecundaria.message}</p>}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">URL do Logo</label>
              <input
                {...brandingForm.register('logoUrl')}
                placeholder="https://meusite.com/logo.png"
                className="w-full border px-3 py-2 rounded-md text-sm"
              />
              {brandingForm.formState.errors.logoUrl && <p className="text-red-500 text-xs mt-1">{brandingForm.formState.errors.logoUrl.message}</p>}
              <p className="text-xs text-slate-400 mt-1">Cole a URL pública de uma imagem (PNG, SVG, JPG). Recomendado: 128×128px.</p>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={salvandoBranding} className="bg-blue-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
                {salvandoBranding ? 'Salvando...' : 'Salvar Visual'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Aba Usuários */}
      {aba === 'usuarios' && (
        <section className="bg-white rounded-xl border p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Usuários</h2>
          <AbaUsuarios />
        </section>
      )}
    </div>
  )
}
