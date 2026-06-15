interface Column<T> {
  key: string
  header: string
  render?: (row: T) => React.ReactNode
}

interface Props<T> {
  colunas: Column<T>[]
  dados: T[]
  carregando?: boolean
  vazio?: string
}

export default function DataTable<T extends Record<string, unknown>>({ colunas, dados, carregando, vazio }: Props<T>) {
  if (carregando) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 bg-muted animate-pulse rounded" />
        ))}
      </div>
    )
  }

  if (!dados.length) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        {vazio ?? 'Nenhum registro encontrado.'}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            {colunas.map((col) => (
              <th key={col.key} className="px-4 py-3 text-left font-medium text-muted-foreground">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dados.map((row, i) => (
            <tr key={i} className="border-b hover:bg-muted/50 transition-colors">
              {colunas.map((col) => (
                <td key={col.key} className="px-4 py-3">
                  {col.render ? col.render(row) : String(row[col.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
