interface Props {
  label: string
  valor: string | number
  tendencia?: string
  icon?: React.ReactNode
  color?: 'amber' | 'green' | 'blue' | 'purple' | 'red'
}

const colorMap = {
  amber:  { bg: 'bg-amber-500/10 border-amber-500/20',  icon: 'bg-amber-500/15 text-amber-400',  value: 'text-amber-400' },
  green:  { bg: 'bg-green-500/10 border-green-500/20',  icon: 'bg-green-500/15 text-green-400',  value: 'text-green-400' },
  blue:   { bg: 'bg-blue-500/10 border-blue-500/20',    icon: 'bg-blue-500/15 text-blue-400',    value: 'text-blue-400' },
  purple: { bg: 'bg-purple-500/10 border-purple-500/20',icon: 'bg-purple-500/15 text-purple-400',value: 'text-purple-400' },
  red:    { bg: 'bg-red-500/10 border-red-500/20',      icon: 'bg-red-500/15 text-red-400',      value: 'text-red-400' },
}

export default function StatCard({ label, valor, tendencia, icon, color = 'amber' }: Props) {
  const c = colorMap[color]
  return (
    <div className={`rounded-xl border p-5 flex items-center gap-4 ${c.bg}`}>
      {icon && (
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg shrink-0 ${c.icon}`}>
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs text-slate-400 uppercase tracking-wide font-medium truncate">{label}</p>
        <p className={`text-2xl font-black mt-0.5 ${c.value}`}>{valor}</p>
        {tendencia && <p className="text-xs text-slate-500 mt-0.5">{tendencia}</p>}
      </div>
    </div>
  )
}
