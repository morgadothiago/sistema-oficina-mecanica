interface Checklist {
  combustivel?: string
  riscos?: boolean
  amassados?: boolean
  vidros?: boolean
  pneus?: boolean
  estepe?: boolean
  objetosInterior?: boolean
  documentos?: boolean
  observacoesChecklist?: string
}

interface Props {
  value: Checklist
  onChange: (v: Checklist) => void
  readOnly?: boolean
}

const NIVEIS_COMBUSTIVEL = ['vazio', '1/4', '1/2', '3/4', 'cheio']

const ITENS_BOOL: { key: keyof Checklist; label: string }[] = [
  { key: 'riscos',         label: 'Riscos / Arranhões visíveis' },
  { key: 'amassados',      label: 'Amassados / Danos na lataria' },
  { key: 'vidros',         label: 'Vidros danificados' },
  { key: 'pneus',          label: 'Pneus desgastados ou furados' },
  { key: 'estepe',         label: 'Estepe presente' },
  { key: 'objetosInterior', label: 'Objetos de valor no interior' },
  { key: 'documentos',     label: 'Documentos no veículo' },
]

export default function ChecklistEntrada({ value, onChange, readOnly = false }: Props) {
  function set(field: keyof Checklist, v: any) {
    if (!readOnly) onChange({ ...value, [field]: v })
  }

  return (
    <div className="space-y-4">
      {/* Nível de combustível */}
      <div>
        <label className="text-sm font-medium text-slate-700 block mb-2">Nível de combustível</label>
        <div className="flex gap-2 flex-wrap">
          {NIVEIS_COMBUSTIVEL.map(n => (
            <button
              key={n}
              type="button"
              disabled={readOnly}
              onClick={() => set('combustivel', n)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                value.combustivel === n
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-slate-300 text-slate-600 hover:border-blue-400 hover:text-blue-600 disabled:hover:border-slate-300 disabled:hover:text-slate-600'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Checkboxes */}
      <div>
        <label className="text-sm font-medium text-slate-700 block mb-2">Condição do veículo na entrada</label>
        <div className="space-y-2">
          {ITENS_BOOL.map(({ key, label }) => (
            <label key={key} className={`flex items-center gap-3 text-sm ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}>
              <input
                type="checkbox"
                checked={!!value[key]}
                onChange={e => set(key, e.target.checked)}
                disabled={readOnly}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 disabled:cursor-default"
              />
              <span className={value[key] ? 'text-slate-900 font-medium' : 'text-slate-600'}>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Observações */}
      <div>
        <label className="text-sm font-medium text-slate-700 block mb-1">Observações do checklist</label>
        {readOnly ? (
          <p className="text-sm text-slate-600 min-h-[2rem]">{value.observacoesChecklist || '—'}</p>
        ) : (
          <textarea
            value={value.observacoesChecklist ?? ''}
            onChange={e => set('observacoesChecklist', e.target.value)}
            rows={2}
            placeholder="Anotações adicionais sobre a condição do veículo..."
            className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        )}
      </div>
    </div>
  )
}
