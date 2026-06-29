import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { orcamentosApi } from '../api'
import { CriarOrcamentoInput, OrcamentoFiltros } from '../types'
import { extrairErro } from '../../../services/api'

export const ORCAMENTOS_KEY = 'orcamentos'

export function useOrcamentos(filtros?: OrcamentoFiltros) {
  return useQuery({
    queryKey: [ORCAMENTOS_KEY, filtros],
    queryFn: () => orcamentosApi.listar(filtros),
  })
}

export function useOrcamento(id: string) {
  return useQuery({
    queryKey: [ORCAMENTOS_KEY, id],
    queryFn: () => orcamentosApi.getById(id),
    enabled: !!id,
  })
}

export function useCriarOrcamento() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: (data: CriarOrcamentoInput) => orcamentosApi.criar(data),
    onSuccess: (orc) => {
      qc.invalidateQueries({ queryKey: [ORCAMENTOS_KEY] })
      navigate(`/orcamentos/${orc.id}`)
      toast.success('Orçamento criado')
    },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useAtualizarStatusOrcamento(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (status: string) => orcamentosApi.atualizarStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [ORCAMENTOS_KEY, id] })
      toast.success('Status atualizado')
    },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useConverterEmOS(id: string) {
  const qc = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: (kmEntrada?: number) => orcamentosApi.converterEmOS(id, kmEntrada),
    onSuccess: (os) => {
      qc.invalidateQueries({ queryKey: [ORCAMENTOS_KEY] })
      navigate(`/ordens/${os.id}`)
      toast.success('OS criada com sucesso')
    },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useExcluirOrcamento() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: (id: string) => orcamentosApi.excluir(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [ORCAMENTOS_KEY] })
      navigate('/orcamentos')
      toast.success('Orçamento excluído')
    },
    onError: (e) => toast.error(extrairErro(e)),
  })
}
