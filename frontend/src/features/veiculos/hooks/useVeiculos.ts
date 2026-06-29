import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { veiculosApi } from '../api'
import { CriarVeiculoInput, AtualizarVeiculoInput, VeiculoFiltros } from '../types'
import { extrairErro } from '../../../services/api'

export const VEICULOS_KEY = 'veiculos'

export function useVeiculos(filtros?: VeiculoFiltros) {
  return useQuery({
    queryKey: [VEICULOS_KEY, filtros],
    queryFn: () => veiculosApi.listar(filtros),
  })
}

export function useVeiculo(id: string) {
  return useQuery({
    queryKey: [VEICULOS_KEY, id],
    queryFn: () => veiculosApi.getById(id),
    enabled: !!id,
  })
}

export function useCriarVeiculo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CriarVeiculoInput) => veiculosApi.criar(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [VEICULOS_KEY] }); toast.success('Veículo criado') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useAtualizarVeiculo(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: AtualizarVeiculoInput) => veiculosApi.atualizar(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [VEICULOS_KEY] }); toast.success('Veículo atualizado') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useExcluirVeiculo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => veiculosApi.excluir(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [VEICULOS_KEY] }); toast.success('Veículo excluído') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}
