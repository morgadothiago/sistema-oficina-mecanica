import { useState } from 'react'

interface Props {
  placeholder?: string
  onBusca: (valor: string) => void
}

export default function SearchInput({ placeholder = 'Buscar...', onBusca }: Props) {
  const [valor, setValor] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value
    setValor(v)
    const timer = setTimeout(() => onBusca(v), 300)
    return () => clearTimeout(timer)
  }

  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">🔍</span>
      <input
        type="text"
        value={valor}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full pl-9 pr-4 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background"
      />
    </div>
  )
}
