import { useState } from 'react'

interface Props {
  trigger: React.ReactNode
  titulo: string
  descricao: string
  onConfirm: () => void | Promise<void>
}

export default function ConfirmDialog({ trigger, titulo, descricao, onConfirm }: Props) {
  const [aberto, setAberto] = useState(false)

  const handleConfirm = async () => {
    await onConfirm()
    setAberto(false)
  }

  return (
    <>
      <span onClick={() => setAberto(true)}>{trigger}</span>
      {aberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setAberto(false)} />
          <div className="relative bg-background rounded-lg p-6 max-w-sm w-full mx-4 shadow-lg">
            <h2 className="text-lg font-semibold mb-2">{titulo}</h2>
            <p className="text-muted-foreground text-sm mb-6">{descricao}</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setAberto(false)}
                className="px-4 py-2 border rounded-md text-sm hover:bg-muted"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 py-2 bg-destructive text-destructive-foreground rounded-md text-sm hover:opacity-90"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
