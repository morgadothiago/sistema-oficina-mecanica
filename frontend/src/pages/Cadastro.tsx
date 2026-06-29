import { useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'
import { api } from '../services/api'

// ─── Mask helpers ──────────────────────────────────────────────────────────────
function formatCpfCnpj(valor: string): string {
  const digits = valor.replace(/\D/g, '').slice(0, 14)
  if (digits.length <= 11) {
    return digits
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1-$2')
  }
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

function formatTelefone(valor: string): string {
  const digits = valor.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2')
  }
  return digits
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
}

// ─── Zod schema ────────────────────────────────────────────────────────────────
const schemaCadastro = z.object({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres'),
  nomeOficina: z.string().min(2, 'Nome da oficina deve ter ao menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  cpfCnpj: z
    .string()
    .min(11, 'CPF ou CNPJ inválido')
    .transform(v => v.replace(/\D/g, ''))
    .refine(v => v.length === 11 || v.length === 14, 'CPF (11 dígitos) ou CNPJ (14 dígitos)'),
  telefone: z.string().min(10, 'Telefone inválido'),
  senha: z.string().min(6, 'Senha deve ter ao menos 6 caracteres'),
  confirmarSenha: z.string(),
}).refine(d => d.senha === d.confirmarSenha, {
  message: 'Senhas não conferem',
  path: ['confirmarSenha'],
})

type CadastroFormData = z.infer<typeof schemaCadastro>

// ─── API response types ────────────────────────────────────────────────────────
interface ValidarCpfCnpjResponse {
  valido: boolean
  tipo?: 'cpf' | 'cnpj'
  razaoSocial?: string
  erro?: string
}

// ─── Spinner ───────────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}

// ─── Field wrapper ─────────────────────────────────────────────────────────────
function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">
        {label}
      </label>
      {children}
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function Cadastro() {
  const navigate = useNavigate()
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const conviteToken = params.get('convite')
  const conviteEmail = params.get('email') ?? ''
  const isConvite = !!conviteToken

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CadastroFormData>({
    resolver: zodResolver(schemaCadastro),
  })

  const cpfCnpjValue = watch('cpfCnpj') ?? ''
  const telefoneValue = watch('telefone') ?? ''

  const onSubmit = async (data: CadastroFormData) => {
    const cpfCnpjLimpo = data.cpfCnpj

    // Convite flow: skip CPF/CNPJ backend validation
    if (!isConvite) {
      try {
        const resp = await api.post<ValidarCpfCnpjResponse>('/registro/validar', { cpfCnpj: cpfCnpjLimpo })
        if (!resp.data.valido) {
          toast.error(resp.data.erro ?? 'CPF/CNPJ inválido')
          return
        }
      } catch (err: unknown) {
        const axiosErr = err as { response?: { data?: { erro?: string } } }
        toast.error(axiosErr?.response?.data?.erro ?? 'Erro ao validar CPF/CNPJ')
        return
      }
    }

    // Create Supabase user
    const metadata = isConvite
      ? { nome: data.nome, conviteToken }
      : { nome: data.nome, nomeOficina: data.nomeOficina, cpfCnpj: cpfCnpjLimpo, telefone: data.telefone.replace(/\D/g, '') }

    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email: data.email,
      password: data.senha,
      options: { data: metadata },
    })

    if (signUpError) {
      toast.error(traduzirErroSupabase(signUpError.message))
      return
    }

    if (!authData.session) {
      navigate('/verificar-email', { state: { email: data.email, convite: conviteToken } })
    }
    // If session exists, onAuthStateChange in AuthContext will redirect
  }

  function traduzirErroSupabase(msg: string): string {
    if (msg.includes('already registered') || msg.includes('User already registered')) {
      return 'Este email já está cadastrado. Faça login ou use outro email.'
    }
    if (msg.includes('Invalid email')) return 'Email inválido.'
    if (msg.includes('Password should be')) return 'Senha deve ter ao menos 6 caracteres.'
    return 'Erro ao criar conta. Tente novamente.'
  }

  const inputClass =
    'w-full px-3.5 py-2.5 bg-slate-700/50 border border-slate-600/60 rounded-lg text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-colors'

  return (
    <div className="min-h-screen flex bg-slate-950">
      {/* Left panel — desktop only */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 flex-col items-center justify-center p-12 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[300px] bg-amber-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative max-w-sm text-center">
          {/* Logo */}
          <div className="flex items-center justify-center gap-2.5 mb-10">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center font-black text-black text-lg shadow-lg shadow-amber-500/25">
              O
            </div>
            <span className="font-black text-2xl text-white">
              Oficina <span className="text-amber-500">Pro</span>
            </span>
          </div>

          <h2 className="text-3xl font-black text-white mb-4 leading-tight">
            14 dias grátis,<br />
            <span className="text-amber-500">sem cartão</span>
          </h2>
          <p className="text-slate-400 text-base leading-relaxed mb-10">
            Gerencie ordens de serviço, estoque, financeiro e muito mais — tudo em um só lugar.
          </p>

          <div className="space-y-3.5 text-left">
            {[
              'Ordens de serviço ilimitadas',
              'Controle de estoque automático',
              'Financeiro e caixa diário',
              'Clientes e veículos',
              'Dashboard com relatórios',
              'Suporte em português',
            ].map(item => (
              <div key={item} className="flex items-center gap-3 text-sm text-slate-300">
                <span className="w-5 h-5 bg-amber-500/15 border border-amber-500/30 rounded-full flex items-center justify-center text-amber-400 text-xs font-bold shrink-0">
                  ✓
                </span>
                {item}
              </div>
            ))}
          </div>

          <div className="mt-10 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
            <p className="text-amber-400 text-sm font-semibold">
              "Em 3 meses aumentei o faturamento em 40%"
            </p>
            <p className="text-slate-500 text-xs mt-1">Carlos Mendes — Auto Mendes SP</p>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-950">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center font-black text-black text-sm">
              O
            </div>
            <span className="font-black text-xl text-white">
              Oficina <span className="text-amber-500">Pro</span>
            </span>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-8 backdrop-blur-sm shadow-2xl">
            <div className="mb-7">
              <h1 className="text-2xl font-black text-white">Criar conta grátis</h1>
              <p className="text-slate-400 text-sm mt-1.5">
                14 dias de trial. Sem cartão de crédito.
              </p>
            </div>

            {isConvite && (
              <div className="mb-5 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-sm text-amber-400 text-center">
                Criando conta para entrar como convidado
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Field label="Nome completo" error={errors.nome?.message}>
                <input
                  {...register('nome')}
                  type="text"
                  placeholder="João da Silva"
                  className={inputClass}
                />
              </Field>

              {!isConvite && (
                <Field label="Nome da oficina" error={errors.nomeOficina?.message}>
                  <input
                    {...register('nomeOficina')}
                    type="text"
                    placeholder="Oficina Central"
                    className={inputClass}
                  />
                </Field>
              )}

              <Field label="Email" error={errors.email?.message}>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="seu@email.com"
                  readOnly={isConvite}
                  defaultValue={isConvite ? conviteEmail : undefined}
                  className={inputClass}
                />
              </Field>

              {!isConvite && (
                <>
                  <Field label="CPF ou CNPJ" error={errors.cpfCnpj?.message}>
                    <input
                      {...register('cpfCnpj')}
                      type="text"
                      inputMode="numeric"
                      placeholder="000.000.000-00"
                      value={formatCpfCnpj(cpfCnpjValue)}
                      onChange={e => setValue('cpfCnpj', e.target.value, { shouldValidate: false })}
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Telefone" error={errors.telefone?.message}>
                    <input
                      {...register('telefone')}
                      type="text"
                      inputMode="numeric"
                      placeholder="(00) 00000-0000"
                      value={formatTelefone(telefoneValue)}
                      onChange={e => setValue('telefone', e.target.value, { shouldValidate: false })}
                      className={inputClass}
                    />
                  </Field>
                </>
              )}

              <div className="grid grid-cols-2 gap-3">
                <Field label="Senha" error={errors.senha?.message}>
                  <input
                    {...register('senha')}
                    type="password"
                    placeholder="••••••••"
                    className={inputClass}
                  />
                </Field>

                <Field label="Confirmar senha" error={errors.confirmarSenha?.message}>
                  <input
                    {...register('confirmarSenha')}
                    type="password"
                    placeholder="••••••••"
                    className={inputClass}
                  />
                </Field>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold py-3 rounded-xl text-sm transition-all duration-200 hover:scale-[1.01] flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
              >
                {isSubmitting && <Spinner />}
                {isSubmitting ? 'Criando conta...' : 'Criar conta grátis'}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              Já tem conta?{' '}
              <a href="/login" className="text-amber-400 hover:text-amber-300 font-medium transition-colors">
                Entrar
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
