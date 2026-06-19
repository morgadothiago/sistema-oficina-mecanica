import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { adminApi } from '../api'
import { extrairErro } from '../../../services/api'

export const ADMIN_KEY = 'admin'

export function useOficinas() {
  return useQuery({ queryKey: [ADMIN_KEY, 'oficinas'], queryFn: adminApi.listarOficinas })
}

export function useOficina(id: string) {
  return useQuery({
    queryKey: [ADMIN_KEY, 'oficinas', id],
    queryFn: () => adminApi.getOficina(id),
    enabled: !!id,
  })
}

export function useAtivarPlano() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, plano }: { id: string; plano: string }) => adminApi.ativarPlano(id, plano),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [ADMIN_KEY] }); toast.success('Plano ativado') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useExcluirOficina() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminApi.excluirOficina(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: [ADMIN_KEY] }); toast.success('Oficina excluída') },
    onError: (e) => toast.error(extrairErro(e)),
  })
}

export function useUsuarios(oficinaId?: string) {
  return useQuery({
    queryKey: [ADMIN_KEY, 'usuarios', oficinaId],
    queryFn: () => adminApi.listarUsuarios(oficinaId),
  })
}

export function useAdminStats() {
  return useQuery({ queryKey: [ADMIN_KEY, 'stats'], queryFn: adminApi.stats })
}
