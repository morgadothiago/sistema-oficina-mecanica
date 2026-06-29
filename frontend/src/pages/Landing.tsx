import { useRef, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView, animate } from 'framer-motion'

// ─── Animated counter ─────────────────────────────────────────────────────────
function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  useEffect(() => {
    if (!inView || !ref.current) return
    const c = animate(0, to, { duration: 2, ease: 'easeOut', onUpdate: v => { if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('pt-BR') + suffix } })
    return () => c.stop()
  }, [inView, to, suffix])
  return <span ref={ref}>0{suffix}</span>
}

function FadeIn({ children, delay = 0, className = '', direction = 'up' }: { children: React.ReactNode; delay?: number; className?: string; direction?: 'up' | 'left' | 'right' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-50px' })
  const initial = direction === 'left' ? { opacity: 0, x: -30 } : direction === 'right' ? { opacity: 0, x: 30 } : { opacity: 0, y: 24 }
  return (
    <motion.div ref={ref} initial={initial} animate={inView ? { opacity: 1, x: 0, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>
      {children}
    </motion.div>
  )
}

// ─── Dashboard screenshot mockup ──────────────────────────────────────────────
function AppMockup() {
  return (
    <div className="rounded-2xl overflow-hidden border border-slate-700/60 shadow-2xl bg-slate-900 text-left">
      {/* Browser chrome */}
      <div className="flex items-center gap-2 px-4 py-3 bg-slate-800 border-b border-slate-700/60">
        <div className="flex gap-1.5 shrink-0">
          <div className="w-3 h-3 rounded-full bg-red-400/70" />
          <div className="w-3 h-3 rounded-full bg-amber-400/70" />
          <div className="w-3 h-3 rounded-full bg-green-400/70" />
        </div>
        <div className="flex-1 mx-4 bg-slate-700/60 rounded-md h-5 flex items-center px-3">
          <span className="text-slate-400 text-[10px]">🔒 app.oficinapro.com.br/dashboard</span>
        </div>
      </div>
      {/* App layout */}
      <div className="flex" style={{ height: 340 }}>
        {/* Sidebar */}
        <div className="w-44 bg-slate-950 border-r border-slate-800 p-3 flex flex-col shrink-0">
          <div className="flex items-center gap-2 px-2 py-2.5 mb-4">
            <div className="w-7 h-7 bg-amber-500 rounded-lg flex items-center justify-center text-xs font-black text-black shrink-0">O</div>
            <div>
              <div className="text-xs font-bold text-white leading-none">Oficina Central</div>
              <div className="text-[9px] text-slate-500 mt-0.5">Admin</div>
            </div>
          </div>
          {[
            { icon: '▪', label: 'Dashboard', active: true },
            { icon: '▪', label: 'Ordens de Serviço', active: false },
            { icon: '▪', label: 'Clientes', active: false },
            { icon: '▪', label: 'Veículos', active: false },
            { icon: '▪', label: 'Estoque', active: false },
            { icon: '▪', label: 'Financeiro', active: false },
            { icon: '▪', label: 'Caixa', active: false },
          ].map(item => (
            <div key={item.label} className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-[10px] mb-0.5 ${item.active ? 'bg-amber-500/15 text-amber-400 font-semibold border border-amber-500/20' : 'text-slate-500 hover:text-slate-300'}`}>
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${item.active ? 'bg-amber-400' : 'bg-slate-700'}`} />
              {item.label}
            </div>
          ))}
        </div>
        {/* Main content */}
        <div className="flex-1 p-4 overflow-hidden bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs text-slate-400">Quinta-feira, 17 Jun</div>
              <div className="text-sm font-bold text-white">Bom dia, Carlos 👋</div>
            </div>
            <button className="bg-amber-500 text-black text-[10px] font-bold px-3 py-1.5 rounded-lg">+ Nova OS</button>
          </div>
          {/* KPI cards */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            {[
              { label: 'OS Abertas', value: '32', delta: '+8 hoje', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
              { label: 'Concluídas', value: '198', delta: '+3 hoje', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
              { label: 'Receita mês', value: 'R$48k', delta: '+12%', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
              { label: 'Ticket médio', value: 'R$247', delta: '+5%', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
            ].map(c => (
              <div key={c.label} className={`rounded-xl p-3 border ${c.bg}`}>
                <div className="text-slate-400 text-[8px] mb-1">{c.label}</div>
                <div className={`text-sm font-black ${c.color}`}>{c.value}</div>
                <div className="text-[8px] text-slate-500 mt-0.5">{c.delta}</div>
              </div>
            ))}
          </div>
          {/* Recent OS table */}
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/40 overflow-hidden">
            <div className="px-3 py-2 border-b border-slate-700/40 flex items-center justify-between">
              <span className="text-[10px] font-semibold text-slate-300">Ordens Recentes</span>
              <span className="text-[9px] text-amber-400">Ver todas →</span>
            </div>
            <div className="divide-y divide-slate-700/30">
              {[
                { os: 'OS-0248', car: 'Toyota Corolla · AHJ-2391', client: 'João Silva', status: 'Em andamento', statusColor: 'text-amber-400 bg-amber-500/10', value: 'R$ 380' },
                { os: 'OS-0247', car: 'Honda Civic · BKP-1142', client: 'Maria Santos', status: 'Aguard. peça', statusColor: 'text-blue-400 bg-blue-500/10', value: 'R$ 720' },
                { os: 'OS-0246', car: 'VW Gol · CRT-9920', client: 'Pedro Costa', status: 'Concluída', statusColor: 'text-green-400 bg-green-500/10', value: 'R$ 180' },
              ].map(o => (
                <div key={o.os} className="flex items-center px-3 py-2 gap-3">
                  <span className="text-[9px] font-mono text-slate-500 w-14 shrink-0">{o.os}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[9px] text-white font-medium truncate">{o.car}</div>
                    <div className="text-[8px] text-slate-500">{o.client}</div>
                  </div>
                  <span className={`text-[8px] font-medium px-2 py-0.5 rounded-full shrink-0 ${o.statusColor}`}>{o.status}</span>
                  <span className="text-[9px] font-bold text-slate-300 shrink-0 w-12 text-right">{o.value}</span>
                </div>
              ))}
            </div>
          </div>
          {/* Mini chart */}
          <div className="mt-3 bg-slate-800/50 rounded-xl border border-slate-700/40 p-3">
            <div className="text-[9px] text-slate-400 mb-2">Receita — últimos 7 dias</div>
            <div className="flex items-end gap-1 h-8">
              {[40, 65, 45, 80, 60, 95, 72].map((h, i) => (
                <motion.div key={i} className="flex-1 rounded-sm"
                  style={{ background: i === 5 ? '#f59e0b' : '#334155' }}
                  initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
                  transition={{ delay: 0.5 + i * 0.05, duration: 0.4, transformOrigin: 'bottom' }}
                  transformOrigin="bottom"
                >
                  <div style={{ height: `${h}%`, background: i === 5 ? '#f59e0b' : '#334155', borderRadius: 2 }} />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Pricing toggle ───────────────────────────────────────────────────────────
function Pricing() {
  const [anual, setAnual] = useState(true)

  const plans = [
    {
      name: 'Starter',
      monthly: 97,
      annual: 77,
      desc: 'Para quem está começando',
      features: [
        '2 usuários (admin + atendente)',
        'Ordens de serviço ilimitadas',
        'Clientes e veículos',
        'Controle de estoque',
        'Dashboard básico',
        'Suporte por email',
      ],
      cta: 'Começar grátis',
      popular: false,
    },
    {
      name: 'Profissional',
      monthly: 197,
      annual: 157,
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
      cta: 'Começar grátis',
      popular: true,
    },
    {
      name: 'Empresarial',
      monthly: 397,
      annual: 317,
      desc: 'Para redes de oficinas',
      features: [
        'Usuários ilimitados',
        'Tudo do Profissional',
        'Multi-unidade',
        'API de integração',
        'Gerente de conta dedicado',
        'SLA 99,9% uptime',
      ],
      cta: 'Falar com vendas',
      popular: false,
    },
  ]

  return (
    <section id="precos" className="py-28 px-6 bg-slate-900/40">
      <div className="max-w-5xl mx-auto">
        <FadeIn className="text-center mb-14">
          <div className="text-amber-500 text-xs font-bold uppercase tracking-widest mb-3">Planos</div>
          <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
            Preço justo, sem surpresa
          </h2>
          <p className="text-slate-400 mb-8">14 dias grátis em qualquer plano. Sem cartão de crédito.</p>

          {/* Toggle */}
          <div className="inline-flex items-center bg-slate-800 rounded-xl p-1 gap-1">
            <button onClick={() => setAnual(false)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${!anual ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'}`}>
              Mensal
            </button>
            <button onClick={() => setAnual(true)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${anual ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'}`}>
              Anual
              <span className="bg-green-500/20 text-green-400 text-[10px] font-bold px-2 py-0.5 rounded-full">-20%</span>
            </button>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {plans.map((p, i) => (
            <FadeIn key={p.name} delay={i * 0.08}>
              <div className={`h-full flex flex-col rounded-2xl p-6 border relative overflow-hidden ${
                p.popular
                  ? 'bg-white text-slate-900 border-white shadow-2xl shadow-white/10 scale-[1.02]'
                  : 'bg-slate-900 text-white border-slate-700/60'
              }`}>
                {p.popular && <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-400" />}
                {p.popular && (
                  <div className="absolute top-4 right-4 bg-amber-500 text-black text-[10px] font-black px-2.5 py-1 rounded-full">
                    MAIS POPULAR
                  </div>
                )}
                <div className="mb-6">
                  <div className={`text-sm font-semibold mb-1 ${p.popular ? 'text-slate-500' : 'text-slate-400'}`}>{p.name}</div>
                  <div className="flex items-end gap-1 mb-1">
                    <span className="text-4xl font-black">
                      R$ {anual ? p.annual : p.monthly}
                    </span>
                    <span className={`text-sm mb-1.5 ${p.popular ? 'text-slate-400' : 'text-slate-500'}`}>/mês</span>
                  </div>
                  {anual && (
                    <div className={`text-xs ${p.popular ? 'text-slate-400' : 'text-slate-500'}`}>
                      Cobrado R$ {(p.annual * 12).toLocaleString('pt-BR')}/ano
                    </div>
                  )}
                  <p className={`text-sm mt-2 ${p.popular ? 'text-slate-500' : 'text-slate-400'}`}>{p.desc}</p>
                </div>
                <ul className="flex-1 space-y-2.5 mb-6">
                  {p.features.map(f => (
                    <li key={f} className={`flex items-start gap-2.5 text-sm ${p.popular ? 'text-slate-700' : 'text-slate-300'}`}>
                      <span className={`mt-0.5 shrink-0 font-bold ${p.popular ? 'text-amber-500' : 'text-amber-400'}`}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                {p.cta === 'Falar com vendas' ? (
                  <a href="mailto:contato@oficinapro.com.br" className={`block text-center py-3.5 rounded-xl font-bold text-sm transition-all duration-200 hover:scale-[1.02] ${
                    p.popular
                      ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                  }`}>
                    {p.cta}
                  </a>
                ) : (
                  <Link to="/cadastro" className={`block text-center py-3.5 rounded-xl font-bold text-sm transition-all duration-200 hover:scale-[1.02] ${
                    p.popular
                      ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                  }`}>
                    {p.cta}
                  </Link>
                )}
              </div>
            </FadeIn>
          ))}
        </div>

        <FadeIn className="mt-10 text-center">
          <p className="text-slate-500 text-sm">
            Precisa de algo diferente?{' '}
            <a href="mailto:contato@oficinapro.com.br" className="text-amber-400 hover:text-amber-300">Fale com a gente</a>
          </p>
        </FadeIn>
      </div>
    </section>
  )
}

// ─── FAQ ─────────────────────────────────────────────────────────────────────
function FAQ() {
  const [open, setOpen] = useState<number | null>(null)
  const items = [
    { q: 'Preciso de cartão de crédito para o teste grátis?', a: 'Não. 14 dias grátis sem cartão, sem compromisso. Você só paga se decidir continuar.' },
    { q: 'Quanto tempo leva para configurar?', a: 'Menos de 5 minutos. Crie a conta, adicione o nome da sua oficina e já pode abrir a primeira OS.' },
    { q: 'Meus dados ficam seguros?', a: 'Sim. Cada oficina tem dados 100% isolados. Usamos Supabase com criptografia em repouso e em trânsito.' },
    { q: 'Posso cancelar quando quiser?', a: 'Sim, sem multa e sem burocracia. Cancele pelo painel a qualquer momento.' },
    { q: 'O sistema funciona no celular?', a: 'Sim. O sistema é responsivo e funciona no navegador do celular. App nativo está no roadmap.' },
    { q: 'Tem suporte em português?', a: 'Sim. Suporte 100% em português por email e WhatsApp, com resposta em menos de 4 horas em dias úteis.' },
  ]
  return (
    <section className="py-24 px-6">
      <div className="max-w-2xl mx-auto">
        <FadeIn className="text-center mb-12">
          <h2 className="text-4xl font-black text-white mb-3">Dúvidas frequentes</h2>
          <p className="text-slate-400">Não encontrou o que procura? <a href="mailto:contato@oficinapro.com.br" className="text-amber-400">Manda um email.</a></p>
        </FadeIn>
        <div className="space-y-2">
          {items.map((item, i) => (
            <FadeIn key={i} delay={i * 0.04}>
              <div className="border border-slate-800 rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-800/50 transition-colors"
                >
                  <span className="font-semibold text-white text-sm">{item.q}</span>
                  <span className={`text-amber-400 text-lg shrink-0 ml-4 transition-transform ${open === i ? 'rotate-45' : ''}`}>+</span>
                </button>
                {open === i && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="overflow-hidden">
                    <div className="px-5 pb-4 text-slate-400 text-sm leading-relaxed border-t border-slate-800/60 pt-3">
                      {item.a}
                    </div>
                  </motion.div>
                )}
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Landing() {
  return (
    <div className="bg-slate-950 text-white min-h-screen overflow-x-hidden">

      {/* ── NAV ───────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 lg:px-16 py-4 bg-slate-950/95 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center font-black text-black text-sm shadow-lg shadow-amber-500/25">O</div>
          <span className="font-black text-lg">Oficina <span className="text-amber-500">Pro</span></span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
          <a href="#funcionalidades" className="hover:text-white transition-colors">Funcionalidades</a>
          <a href="#precos" className="hover:text-white transition-colors">Preços</a>
          <a href="#depoimentos" className="hover:text-white transition-colors">Depoimentos</a>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-slate-400 hover:text-white transition-colors hidden sm:block px-3 py-2">Entrar</Link>
          <Link to="/cadastro" className="text-sm bg-amber-500 hover:bg-amber-400 text-black px-5 py-2.5 rounded-lg font-bold transition-all shadow-lg shadow-amber-500/20 hover:shadow-amber-400/30 hover:scale-105">
            Começar grátis
          </Link>
        </div>
      </nav>

      {/* ── HERO ──────────────────────────────────────────────────────── */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* BG */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-amber-500/5 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-6xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-14 items-start">
            {/* Copy */}
            <div className="pt-4">
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold px-3.5 py-1.5 rounded-full mb-6">
                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                1.200+ oficinas no Brasil já usam
              </motion.div>

              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08 }}
                className="text-5xl xl:text-6xl font-black leading-[1.1] mb-6 tracking-tight">
                Sua oficina<br />
                no <span className="text-amber-500">próximo nível</span>
              </motion.h1>

              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.16 }}
                className="text-slate-400 text-lg leading-relaxed mb-8 max-w-md">
                Gerencie <strong className="text-white">ordens de serviço</strong>, clientes, estoque, caixa e financeiro
                em um sistema criado para mecânicos de verdade.
              </motion.p>

              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.22 }}
                className="flex flex-wrap gap-3 mb-10">
                <Link to="/cadastro"
                  className="group flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-black px-7 py-4 rounded-xl text-base transition-all duration-200 shadow-xl shadow-amber-500/25 hover:scale-[1.03]">
                  Testar grátis por 14 dias
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </Link>
              </motion.div>

              {/* Trust */}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
                className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-300">
                {['Sem cartão de crédito', 'Cancele quando quiser', 'Suporte em português'].map(t => (
                  <span key={t} className="flex items-center gap-1.5">
                    <span className="text-green-400 font-bold">✓</span> {t}
                  </span>
                ))}
              </motion.div>
            </div>

            {/* Mockup */}
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25 }}
              className="relative">
              <div className="absolute -inset-4 bg-gradient-to-br from-amber-500/10 via-transparent to-blue-600/10 rounded-3xl blur-2xl" />
              <div className="relative">
                <AppMockup />
              </div>
              {/* Floating badges */}
              <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-4 -left-4 bg-green-500 text-white text-xs font-bold px-3 py-2 rounded-xl shadow-lg shadow-green-500/25 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                OS Concluída!
              </motion.div>
              <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 3.5, repeat: Infinity, delay: 0.5 }}
                className="absolute -bottom-4 -right-4 bg-slate-800 border border-slate-700 text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-lg flex items-center gap-2">
                <span className="text-amber-400">💰</span> Receita +12% esse mês
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── LOGOS / SOCIAL PROOF ─────────────────────────────────────── */}
      <section className="py-10 border-y border-slate-800/60">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-slate-400 text-xs uppercase tracking-widest mb-6 font-medium">Confiado por oficinas em todo o Brasil</p>
          <div className="flex flex-wrap items-center justify-center gap-8 text-slate-400 font-bold text-sm">
            {['Auto Mendes SP', 'Oficina Central RJ', 'Mecânica Lima BH', 'Auto Sul Porto Alegre', 'Pró Mecânica Recife'].map(n => (
              <span key={n} className="opacity-70 hover:opacity-100 transition-opacity">{n}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROBLEMA → SOLUÇÃO ───────────────────────────────────────── */}
      <section className="py-28 px-6">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-black mb-4">
              Você ainda usa <span className="line-through text-slate-600">caderno</span> e <span className="line-through text-slate-600">WhatsApp</span>?
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Oficinas que usam controle manual perdem em média <strong className="text-white">R$4.200/mês</strong> em serviços esquecidos, peças sem controle e caixa desorganizado.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {[
              { emoji: '😤', problem: 'OS perdidas no caderno', solution: 'Todas as ordens num só lugar, com status em tempo real' },
              { emoji: '😰', problem: 'Estoque que some sem explicação', solution: 'Entrada e saída automática vinculada a cada OS' },
              { emoji: '😵', problem: 'Não sabe quanto entrou no mês', solution: 'Financeiro e caixa com relatório em segundos' },
            ].map((item, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center h-full">
                  <div className="text-3xl mb-4">{item.emoji}</div>
                  <div className="text-slate-500 text-sm line-through mb-3">{item.problem}</div>
                  <div className="w-8 h-0.5 bg-amber-500/50 mx-auto mb-3" />
                  <div className="text-white text-sm font-medium leading-relaxed">{item.solution}</div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ────────────────────────────────────────────────────── */}
      <section className="py-16 bg-amber-500 text-black">
        <div className="max-w-4xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {[
            { n: 1200, s: '+', label: 'Oficinas ativas' },
            { n: 48000, s: '+', label: 'OS por mês' },
            { n: 4200, s: 'R$', label: 'Economizados/mês em média', prefix: true },
            { n: 98, s: '%', label: 'Clientes satisfeitos' },
          ].map(s => (
            <FadeIn key={s.label}>
              <div className="text-3xl lg:text-4xl font-black mb-1">
                {s.prefix ? 'R$' : ''}<Counter to={s.n} suffix={s.prefix ? '' : s.s} />
              </div>
              <div className="text-black/60 text-sm font-medium">{s.label}</div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────────────── */}
      <section id="funcionalidades" className="py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <FadeIn className="text-center mb-16">
            <div className="text-amber-500 text-xs font-bold uppercase tracking-widest mb-3">Funcionalidades</div>
            <h2 className="text-4xl lg:text-5xl font-black mb-4">Tudo que você precisa, nada que você não precisa</h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">Simples de usar. Poderoso o suficiente para escalar.</p>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: '📋', title: 'Ordens de Serviço', desc: 'Abra, acompanhe e conclua OS com status em tempo real. Histórico completo de cada veículo atendido.', color: 'amber' },
              { icon: '👥', title: 'Clientes e Veículos', desc: 'Ficha completa com todos os veículos e serviços anteriores. Busca por placa, nome ou CPF.', color: 'blue' },
              { icon: '📦', title: 'Controle de Estoque', desc: 'Alerta de mínimo, entrada/saída automática vinculada às OS. Nunca fique sem peça no momento errado.', color: 'green' },
              { icon: '💰', title: 'Financeiro', desc: 'Receita total, ticket médio, pagamentos pendentes e relatórios por período. Visão clara do dinheiro.', color: 'purple' },
              { icon: '💵', title: 'Caixa Diário', desc: 'Abra e feche o caixa, controle entradas e saídas. Extrato completo de cada movimentação.', color: 'red' },
              { icon: '🎨', title: 'Marca Própria', desc: 'Coloque o nome, logo e cores da sua oficina. Seu sistema, sua identidade.', color: 'cyan' },
            ].map((f, i) => (
              <FadeIn key={f.title} delay={i * 0.07}>
                <div className="h-full bg-slate-900 border border-slate-800 hover:border-slate-600 rounded-2xl p-6 transition-all duration-300 group">
                  <div className="text-3xl mb-4">{f.icon}</div>
                  <h3 className="font-bold text-white mb-2 text-base">{f.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-slate-900/40 border-y border-slate-800/60">
        <div className="max-w-4xl mx-auto">
          <FadeIn className="text-center mb-16">
            <h2 className="text-4xl font-black mb-3">Pronto em <span className="text-amber-500">5 minutos</span></h2>
            <p className="text-slate-400">Sem instalação. Sem treinamento de dias. Direto ao ponto.</p>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-8 left-1/6 right-1/6 h-px bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />
            {[
              { step: '01', title: 'Crie sua conta', desc: 'Cadastro em 1 minuto. Sem cartão, sem burocracia.' },
              { step: '02', title: 'Configure sua oficina', desc: 'Nome, logo, cores e usuários. Tudo em menos de 5 minutos.' },
              { step: '03', title: 'Comece a usar', desc: 'Abra sua primeira OS e veja o sistema funcionando agora.' },
            ].map((s, i) => (
              <FadeIn key={s.step} delay={i * 0.12}>
                <div className="text-center relative">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-500/10 border-2 border-amber-500/30 text-amber-500 font-black text-xl rounded-2xl mb-4">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-white mb-2">{s.title}</h3>
                  <p className="text-slate-400 text-sm">{s.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
          <FadeIn className="text-center mt-12">
            <Link to="/cadastro" className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-8 py-4 rounded-xl transition-all hover:scale-105 shadow-lg shadow-amber-500/20">
              Criar conta grátis agora
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────────── */}
      <section id="depoimentos" className="py-28 px-6">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-14">
            <div className="text-amber-500 text-xs font-bold uppercase tracking-widest mb-3">Depoimentos</div>
            <h2 className="text-4xl font-black text-white mb-3">O que nossos clientes dizem</h2>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Carlos Mendes',
                role: 'Dono — Auto Mendes',
                city: 'São Paulo, SP',
                text: 'Em 3 meses, aumentei meu faturamento em 40%. Antes eu perdia OS esquecidas toda semana. Agora sei exatamente o que está em andamento a qualquer momento.',
                highlight: '+40% de faturamento em 3 meses',
              },
              {
                name: 'Fernanda Souza',
                role: 'Gestora — Oficina Central',
                city: 'Rio de Janeiro, RJ',
                text: 'O controle financeiro mudou completamente minha visão do negócio. Pela primeira vez na vida eu sei exatamente o que entra e sai da oficina todo mês.',
                highlight: 'Controle financeiro real pela 1ª vez',
              },
              {
                name: 'Roberto Lima',
                role: 'Mecânico autônomo',
                city: 'Belo Horizonte, MG',
                text: 'Minha equipe aprendeu em menos de um dia. O suporte respondeu minha dúvida em 45 minutos. Sistema simples que funciona de verdade.',
                highlight: 'Equipe treinada em 1 dia',
              },
            ].map((t, i) => (
              <FadeIn key={t.name} delay={i * 0.1}>
                <div className="bg-slate-900 border border-slate-800 hover:border-amber-500/20 rounded-2xl p-6 flex flex-col h-full transition-all duration-300">
                  <div className="text-amber-400 mb-3 text-sm">★★★★★</div>
                  <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold px-3 py-1.5 rounded-lg mb-4 inline-block self-start">
                    "{t.highlight}"
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed flex-1 mb-5">"{t.text}"</p>
                  <div className="border-t border-slate-800 pt-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-xs">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-white text-sm font-semibold">{t.name}</div>
                      <div className="text-slate-500 text-xs">{t.role} · {t.city}</div>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ──────────────────────────────────────────────────── */}
      <Pricing />

      {/* ── FAQ ──────────────────────────────────────────────────────── */}
      <FAQ />

      {/* ── FINAL CTA ────────────────────────────────────────────────── */}
      <section className="py-28 px-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[700px] h-[400px] bg-amber-500/5 rounded-full blur-[130px]" />
          </div>
        </div>
        <FadeIn className="relative z-10 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold px-4 py-2 rounded-full mb-6">
            Oferta por tempo limitado · 14 dias completamente grátis
          </div>
          <h2 className="text-5xl lg:text-6xl font-black mb-5 leading-tight tracking-tight">
            Comece hoje.<br />
            <span className="text-amber-500">Sem risco nenhum.</span>
          </h2>
          <p className="text-slate-400 text-lg mb-10">
            14 dias grátis. Sem cartão. Se não gostar, cancele com um clique.
            Mais de 1.200 oficinas já escolheram o Oficina Pro.
          </p>
          <Link to="/cadastro"
            className="group inline-flex items-center gap-3 bg-amber-500 hover:bg-amber-400 text-black font-black px-10 py-5 rounded-xl text-xl transition-all duration-200 shadow-2xl shadow-amber-500/20 hover:scale-[1.03]">
            Criar conta grátis
            <span className="group-hover:translate-x-1 transition-transform text-2xl">→</span>
          </Link>
          <div className="flex items-center justify-center gap-6 mt-6 text-xs text-slate-400">
            <span>✓ Sem cartão</span>
            <span>✓ Cancele quando quiser</span>
            <span>✓ Suporte em português</span>
          </div>
        </FadeIn>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────────── */}
      <footer className="py-12 px-6 border-t border-slate-800/60">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-10">
            <div className="max-w-xs">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center font-black text-black text-sm">O</div>
                <span className="font-black text-lg">Oficina <span className="text-amber-500">Pro</span></span>
              </div>
              <p className="text-slate-500 text-sm">O sistema de gestão feito para oficinas mecânicas brasileiras.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-8 text-sm">
              <div>
                <div className="text-white font-semibold mb-3">Produto</div>
                <ul className="space-y-2 text-slate-500">
                  <li><a href="#funcionalidades" className="hover:text-white transition-colors">Funcionalidades</a></li>
                  <li><a href="#precos" className="hover:text-white transition-colors">Preços</a></li>
                  <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
                </ul>
              </div>
              <div>
                <div className="text-white font-semibold mb-3">Empresa</div>
                <ul className="space-y-2 text-slate-500">
                  <li><a href="#depoimentos" className="hover:text-white transition-colors">Depoimentos</a></li>
                  <li><a href="mailto:contato@oficinapro.com.br" className="hover:text-white transition-colors">Contato</a></li>
                </ul>
              </div>
              <div>
                <div className="text-white font-semibold mb-3">Legal</div>
                <ul className="space-y-2 text-slate-500">
                  <li><a href="#" className="hover:text-white transition-colors">Privacidade</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Termos</a></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-800/60 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <span>© 2026 Oficina Pro. Todos os direitos reservados.</span>
            <span>Feito com ❤️ para mecânicos brasileiros</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
