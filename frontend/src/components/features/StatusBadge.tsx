const statusMap: Record<string, { label: string; className: string }> = {
  aberta:       { label: 'Aberta',       className: 'bg-blue-100 text-blue-700' },
  em_andamento: { label: 'Em andamento', className: 'bg-amber-100 text-amber-700' },
  concluida:    { label: 'Concluída',    className: 'bg-emerald-100 text-emerald-700' },
  entregue:     { label: 'Entregue',     className: 'bg-slate-100 text-slate-600' },
  cancelada:    { label: 'Cancelada',    className: 'bg-red-100 text-red-700' },
  pendente:     { label: 'Pendente',     className: 'bg-yellow-100 text-yellow-700' },
  parcial:      { label: 'Parcial',      className: 'bg-orange-100 text-orange-700' },
  pago:         { label: 'Pago',         className: 'bg-green-100 text-green-700' },
}

export default function StatusBadge({ status }: { status: string }) {
  const config = statusMap[status] ?? { label: status, className: 'bg-gray-100 text-gray-700' }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  )
}
