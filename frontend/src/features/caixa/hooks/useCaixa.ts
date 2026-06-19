import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { caixaApi } from '../api'
import { CriarMovimentacaoInput } from '../types'
import { extrairErro } from '../../../services/api'

export const CAIXA_KEY = 'caixa'

export function useCaixaAtual() {
  return useQuery({ queryKey: [CAIXA_KEY, 'atual'], queryFn: caixaApi.atual })
}

export function useAbrirCaixa() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ saldoInicial, observacoes }: { saldoInicial?: number; observacoes?: string }) =>
      caixaApi.abrir(saldoInicial, observacoes),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [CAIXA_KEY] }); toast.success('Caixa aberto') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useFecharCaixa() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (observacoes?: string) => caixaApi.fechar(observacoes),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [CAIXA_KEY] }); toast.success('Caixa fechado') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useCriarMovimentacao() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CriarMovimentacaoInput) => caixaApi.criarMovimentacao(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [CAIXA_KEY] }); toast.success('Movimentação registrada') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useHistoricoCaixa() {
  return useQuery({ queryKey: [CAIXA_KEY, 'historico'], queryFn: caixaApi.historico })
}
