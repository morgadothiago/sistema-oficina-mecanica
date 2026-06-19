import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ordensApi } from '../api'
import { CriarOrdemInput, OrdemFiltros, ItemOS } from '../types'
import { extrairErro } from '../../../services/api'

export const ORDENS_KEY = 'ordens'

export function useOrdens(filtros?: OrdemFiltros) {
  return useQuery({
    queryKey: [ORDENS_KEY, filtros],
    queryFn: () => ordensApi.listar(filtros),
  })
}

export function useOrdem(id: string) {
  return useQuery({
    queryKey: [ORDENS_KEY, id],
    queryFn: () => ordensApi.getById(id),
    enabled: !!id,
  })
}

export function useCriarOrdem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CriarOrdemInput) => ordensApi.criar(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [ORDENS_KEY] }) },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useAtualizarStatusOrdem(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (status: string) => ordensApi.atualizarStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [ORDENS_KEY, id] })
      qc.invalidateQueries({ queryKey: [ORDENS_KEY] })
      toast.success('Status atualizado')
    },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useAdicionarItem(ordemId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (item: Omit<ItemOS, 'id'>) => ordensApi.adicionarItem(ordemId, item),
    onSuccess: () => qc.invalidateQueries({ queryKey: [ORDENS_KEY, ordemId] }),
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useRemoverItem(ordemId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (itemId: string) => ordensApi.removerItem(ordemId, itemId),
    onSuccess: () => qc.invalidateQueries({ queryKey: [ORDENS_KEY, ordemId] }),
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function usePagamentoOrdem(ordemId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof ordensApi.criarPagamento>[0]) => ordensApi.criarPagamento(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [ORDENS_KEY, ordemId] })
      toast.success('Pagamento registrado')
    },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useAtualizarPagamento(ordemId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ pagamentoId, data }: { pagamentoId: string; data: Parameters<typeof ordensApi.atualizarPagamento>[1] }) =>
      ordensApi.atualizarPagamento(pagamentoId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [ORDENS_KEY, ordemId] })
      toast.success('Pagamento atualizado')
    },
    onError: (e) => toast.error(extrairErro(e)),
  })
}
