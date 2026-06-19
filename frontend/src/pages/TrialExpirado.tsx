import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { supabase } from '../lib/supabase'

// ─── Interfaces ───────────────────────────────────────────────────────────────
interface Plan {
  name: string
  planoKey: 'starter' | 'profissional' | 'empresarial'
  price: number
  desc: string
  features: string[]
  popular: boolean
}

// ─── Schema contato ───────────────────────────────────────────────────────────
const schemaContato = z.object({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  telefone: z.string().min(10, 'Telefone inválido'),
  planoDesejado: z.enum(['starter', 'profissional', 'empresarial'], {
    required_error: 'Selecione um plano',
  }),
  mensagem: z.string().optional(),
})

type ContatoForm = z.infer<typeof schemaContato>

// ─── Plan data ─────────────────────────────────────────────────────────────────
const PLANS: Plan[] = [
  {
    name: 'Starter',
    planoKey: 'starter',
    price: 97,
    desc: 'Para quem está começando',
    features: [
      '2 usuários (admin + atendente)',
      'Ordens de serviço ilimitadas',
      'Controle de estoque',
      'Dashboard básico',
      'Suporte por email',
    ],
    popular: false,
  },
  {
    name: 'Profissional',
    planoKey: 'profissional',
    price: 197,
    desc: 'Para oficinas em crescimento',
    features: [
      'Até 5 usuários',
      'Tudo do Starter',
      'Financeiro completo',
      'Caixa diário',
      'Branding personalizado',
      'Relatórios avançados',
      'Suporte prioritário',
    ],
    popular: true,
  },
  {
    name: 'Empresarial',
    planoKey: 'empresarial',
    price: 397,
    desc: 'Para redes de oficinas',
    features: [
      'Usuários ilimitados',
      'Tudo do Profissional',
      'Multi-unidade',
      'API de integração',
      'Gerente de conta dedicado',
      'SLA 99,9% uptime',
    ],
    popular: false,
  },
]

// ─── Modal Form Contato ───────────────────────────────────────────────────────
function ModalContato({
  planoInicial,
  onClose,
}: {
  planoInicial: 'starter' | 'profissional' | 'empresarial'
  onClose: () => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContatoForm>({
    resolver: zodResolver(schemaContato),
    defaultValues: { planoDesejado: planoInicial },
  })

  const onSubmit = (data: ContatoForm) => {
    const planoLabel = PLANS.find(p => p.planoKey === data.planoDesejado)?.name ?? data.planoDesejado
    const corpo = [
      `Nome: ${data.nome}`,
      `Email: ${data.email}`,
      `Telefone: ${data.telefone}`,
      `Plano desejado: ${planoLabel} (R$ ${PLANS.find(p => p.planoKey === data.planoDesejado)?.price}/mês)`,
      data.mensagem ? `Mensagem: ${data.mensagem}` : '',
    ]
      .filter(Boolean)
      .join('\n')

    const assunto = encodeURIComponent(`Solicitação de plano ${planoLabel} — Oficina Pro`)
    const body = encodeURIComponent(corpo)
    window.location.href = `mailto:contato@oficinapro.com.br?subject=${assunto}&body=${body}`

    toast.success('Solicitação enviada! Entraremos em contato em até 24h.')
    onClose()
  }

  const inputClass =
    'w-full bg-slate-800/60 border border-slate-700/60 text-white text-sm rounded-lg px-3 py-2.5 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-colors'

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700/60 rounded-2xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-white">Solicitar plano</h2>
            <p className="text-slate-400 text-sm mt-0.5">Entraremos em contato em até 24h</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-white transition-colors p-1 -mt-1 -mr-1"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5">
              Nome completo
            </label>
            <input {...register('nome')} placeholder="João da Silva" className={inputClass} />
            {errors.nome && <p className="text-red-400 text-xs mt-1">{errors.nome.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5">
              Email
            </label>
            <input {...register('email')} type="email" placeholder="seu@email.com" className={inputClass} />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5">
              Telefone / WhatsApp
            </label>
            <input {...register('telefone')} placeholder="(11) 99999-9999" className={inputClass} />
            {errors.telefone && <p className="text-red-400 text-xs mt-1">{errors.telefone.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5">
              Plano desejado
            </label>
            <select {...register('planoDesejado')} className={inputClass}>
              <option value="starter">Starter — R$ 97/mês</option>
              <option value="profissional">Profissional — R$ 197/mês</option>
              <option value="empresarial">Empresarial — R$ 397/mês</option>
            </select>
            {errors.planoDesejado && <p className="text-red-400 text-xs mt-1">{errors.planoDesejado.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5">
              Mensagem (opcional)
            </label>
            <textarea
              {...register('mensagem')}
              rows={3}
              placeholder="Conte um pouco sobre sua oficina..."
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm text-slate-400 border border-slate-700 rounded-xl hover:border-slate-600 hover:text-white transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2.5 text-sm font-bold bg-amber-500 hover:bg-amber-400 text-black rounded-xl disabled:opacity-50 transition-all hover:scale-[1.01]"
            >
              Enviar solicitação
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Plan card ─────────────────────────────────────────────────────────────────
function PlanCard({
  plan,
  onSolicitar,
}: {
  plan: Plan
  onSolicitar: (plano: 'starter' | 'profissional' | 'empresarial') => void
}) {
  return (
    <div
      className={`relative flex flex-col rounded-2xl p-6 border overflow-hidden ${
        plan.popular
          ? 'bg-white text-slate-900 border-white shadow-2xl shadow-white/10 scale-[1.02]'
          : 'bg-slate-900 text-white border-slate-700/60'
      }`}
    >
      {plan.popular && (
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-400" />
      )}
      {plan.popular && (
        <div className="absolute top-4 right-4 bg-amber-500 text-black text-[10px] font-black px-2.5 py-1 rounded-full">
          MAIS POPULAR
        </div>
      )}

      <div className="mb-5">
        <div className={`text-sm font-semibold mb-1 ${plan.popular ? 'text-slate-500' : 'text-slate-400'}`}>
          {plan.name}
        </div>
        <div className="flex items-end gap-1 mb-1">
          <span className="text-3xl font-black">R$ {plan.price}</span>
          <span className={`text-sm mb-1.5 ${plan.popular ? 'text-slate-400' : 'text-slate-500'}`}>/mês</span>
        </div>
        <p className={`text-sm mt-1 ${plan.popular ? 'text-slate-500' : 'text-slate-400'}`}>{plan.desc}</p>
      </div>

      <ul className="flex-1 space-y-2.5 mb-6">
        {plan.features.map(f => (
          <li
            key={f}
            className={`flex items-start gap-2.5 text-sm ${plan.popular ? 'text-slate-700' : 'text-slate-300'}`}
          >
            <span className={`mt-0.5 shrink-0 font-bold ${plan.popular ? 'text-amber-500' : 'text-amber-400'}`}>
              ✓
            </span>
            {f}
          </li>
        ))}
      </ul>

      <button
        onClick={() => onSolicitar(plan.planoKey)}
        className={`block w-full text-center py-3 rounded-xl font-bold text-sm transition-all duration-200 hover:scale-[1.02] ${
          plan.popular
            ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/30'
            : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
        }`}
      >
        Solicitar este plano
      </button>
    </div>
  )
}

// ─── Main ──────────────────────────────────────────────────────────────────────
export default function TrialExpirado() {
  const navigate = useNavigate()
  const [modalPlano, setModalPlano] = useState<'starter' | 'profissional' | 'empresarial' | null>(null)

  const handleSair = async () => {
    await supabase.auth.signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-amber-500/4 rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-slate-800/60 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center font-black text-black text-sm shadow-lg shadow-amber-500/25">
            O
          </div>
          <span className="font-black text-lg">
            Oficina <span className="text-amber-500">Pro</span>
          </span>
        </div>
        <button
          onClick={handleSair}
          className="text-sm text-slate-400 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-slate-800"
        >
          Sair da conta
        </button>
      </header>

      {/* Content */}
      <main className="relative z-10 max-w-5xl mx-auto px-6 py-16">
        {/* Hero text */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold px-4 py-2 rounded-full mb-6">
            <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
            Trial encerrado
          </div>
          <h1 className="text-4xl lg:text-5xl font-black mb-4 leading-tight">
            Seu período de teste encerrou
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Escolha um plano para continuar usando o sistema e nao perder nenhum dado da sua oficina.
          </p>
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center mb-14">
          {PLANS.map(plan => (
            <PlanCard
              key={plan.name}
              plan={plan}
              onSolicitar={(plano) => setModalPlano(plano)}
            />
          ))}
        </div>

        {/* Bottom note */}
        <div className="text-center">
          <p className="text-slate-500 text-sm mb-4">
            Precisa de algo diferente?{' '}
            <button
              onClick={() => setModalPlano('profissional')}
              className="text-amber-400 hover:text-amber-300 transition-colors"
            >
              Fale com a gente
            </button>
          </p>
          <button
            onClick={handleSair}
            className="text-sm text-slate-600 hover:text-slate-400 transition-colors"
          >
            Sair da conta
          </button>
        </div>
      </main>

      {/* Modal contato */}
      {modalPlano && (
        <ModalContato
          planoInicial={modalPlano}
          onClose={() => setModalPlano(null)}
        />
      )}
    </div>
  )
}
