import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { pecasApi } from '../api'
import { CriarPecaInput, AtualizarPecaInput, AjustarEstoqueInput } from '../types'
import { extrairErro } from '../../../services/api'

export const PECAS_KEY = 'pecas'

export function usePecas(busca?: string) {
  return useQuery({
    queryKey: [PECAS_KEY, busca],
    queryFn: () => pecasApi.listar(busca),
  })
}

export function useEstoqueBaixo() {
  return useQuery({ queryKey: [PECAS_KEY, 'estoque-baixo'], queryFn: pecasApi.estoqueBaixo })
}

export function usePeca(id: string) {
  return useQuery({
    queryKey: [PECAS_KEY, id],
    queryFn: () => pecasApi.getById(id),
    enabled: !!id,
  })
}

export function useCriarPeca() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CriarPecaInput) => pecasApi.criar(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [PECAS_KEY] }); toast.success('Peça criada') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useAtualizarPeca(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: AtualizarPecaInput) => pecasApi.atualizar(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [PECAS_KEY] }); toast.success('Peça atualizada') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useAjustarEstoque(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: AjustarEstoqueInput) => pecasApi.ajustarEstoque(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [PECAS_KEY] }); toast.success('Estoque ajustado') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useExcluirPeca() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => pecasApi.excluir(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [PECAS_KEY] }); toast.success('Peça excluída') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}
