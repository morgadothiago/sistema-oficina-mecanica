import { api } from '../../services/api'

export const adminApi = {
  listarOficinas: () =>
    api.get('/admin/oficinas').then(r => r.data),

  getOficina: (id: string) =>
    api.get(`/admin/oficinas/${id}`).then(r => r.data),

  ativarPlano: (id: string, plano: string) =>
    api.patch(`/admin/oficinas/${id}/plano`, { plano }).then(r => r.data),

  atualizarOficina: (id: string, data: Record<string, unknown>) =>
    api.patch(`/admin/oficinas/${id}`, data).then(r => r.data),

  excluirOficina: (id: string) =>
    api.delete(`/admin/oficinas/${id}`),

  listarUsuarios: (oficinaId?: string) =>
    api.get('/admin/usuarios', { params: oficinaId ? { oficinaId } : undefined }).then(r => r.data),

  atualizarUsuario: (id: string, data: Record<string, unknown>) =>
    api.patch(`/admin/usuarios/${id}`, data).then(r => r.data),

  stats: () =>
    api.get('/admin/stats').then(r => r.data),
}
