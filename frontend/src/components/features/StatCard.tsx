interface Props {
  label: string
  valor: string | number
  tendencia?: string
  icon?: React.ReactNode
}

export default function StatCard({ label, valor, tendencia, icon }: Props) {
  return (
    <div className="rounded-lg border bg-card p-6 flex items-center gap-4">
      {icon && <div className="rounded-lg bg-primary/10 p-3">{icon}</div>}
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold">{valor}</p>
        {tendencia && <p className="text-xs text-muted-foreground">{tendencia}</p>}
      </div>
    </div>
  )
}
