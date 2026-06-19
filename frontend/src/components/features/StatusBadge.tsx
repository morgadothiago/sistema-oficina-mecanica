const statusMap: Record<string, { label: string; className: string }> = {
  aberta:       { label: 'Aberta',       className: 'bg-blue-500/15 text-blue-400 border border-blue-500/20' },
  em_andamento: { label: 'Em andamento', className: 'bg-amber-500/15 text-amber-400 border border-amber-500/20' },
  concluida:    { label: 'Concluída',    className: 'bg-green-500/15 text-green-400 border border-green-500/20' },
  entregue:     { label: 'Entregue',     className: 'bg-slate-500/15 text-slate-400 border border-slate-500/20' },
  cancelada:    { label: 'Cancelada',    className: 'bg-red-500/15 text-red-400 border border-red-500/20' },
  pendente:     { label: 'Pendente',     className: 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/20' },
  parcial:      { label: 'Parcial',      className: 'bg-orange-500/15 text-orange-400 border border-orange-500/20' },
  pago:         { label: 'Pago',         className: 'bg-green-500/15 text-green-400 border border-green-500/20' },
}

export default function StatusBadge({ status }: { status: string }) {
  const config = statusMap[status] ?? { label: status, className: 'bg-slate-500/15 text-slate-400 border border-slate-500/20' }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  )
}
