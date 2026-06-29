import { useQuery } from '@tanstack/react-query'
import { dashboardApi } from '../api'

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.get,
    refetchInterval: 60_000, // atualiza a cada 1 min
  })
}
