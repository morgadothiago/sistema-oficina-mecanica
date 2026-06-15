interface Props {
  titulo: string
  breadcrumb?: string[]
  acao?: React.ReactNode
}

export default function PageHeader({ titulo, breadcrumb, acao }: Props) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        {breadcrumb && (
          <p className="text-sm text-muted-foreground mb-1">{breadcrumb.join(' / ')}</p>
        )}
        <h1 className="text-2xl font-bold">{titulo}</h1>
      </div>
      {acao}
    </div>
  )
}
