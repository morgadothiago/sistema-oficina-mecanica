import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { clientesApi } from '../api'
import { CriarClienteInput, AtualizarClienteInput } from '../types'
import { extrairErro } from '../../../services/api'

export const CLIENTES_KEY = 'clientes'

export function useClientes() {
  return useQuery({ queryKey: [CLIENTES_KEY], queryFn: clientesApi.listar })
}

export function useCliente(id: string) {
  return useQuery({
    queryKey: [CLIENTES_KEY, id],
    queryFn: () => clientesApi.getById(id),
    enabled: !!id,
  })
}

export function useCriarCliente() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CriarClienteInput) => clientesApi.criar(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [CLIENTES_KEY] }); toast.success('Cliente criado') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useAtualizarCliente(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: AtualizarClienteInput) => clientesApi.atualizar(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [CLIENTES_KEY] }); toast.success('Cliente atualizado') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useExcluirCliente() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => clientesApi.excluir(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [CLIENTES_KEY] }); toast.success('Cliente excluído') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}
