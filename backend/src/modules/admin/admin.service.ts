import { AppError } from '../../shared/errors/AppError'
import { PLANO_MAX_USUARIOS, AtivarPlanoInput, AtualizarUsuarioInput, CriarOficinaAdminInput } from './admin.types'
import { adminRepository } from './admin.repository'

export const adminService = {
  async listarOficinas() {
    return adminRepository.listarOficinas()
  },

  async getOficina(id: string) {
    const oficina = await adminRepository.findOficina(id)
    if (!oficina) throw new AppError('Oficina não encontrada', 404)
    return oficina
  },

  async criarOficina(input: CriarOficinaAdminInput) {
    return adminRepository.criarOficina(input as unknown as Record<string, unknown>)
  },

  async atualizarOficina(id: string, data: Record<string, unknown>) {
    return adminRepository.atualizarOficina(id, data)
  },

  async excluirOficina(id: string) {
    const oficina = await adminRepository.findOficina(id)
    if (!oficina) throw new AppError('Oficina não encontrada', 404)
    return adminRepository.excluirOficina(id)
  },

  async ativarPlano(id: string, input: AtivarPlanoInput) {
    const oficina = await adminRepository.findOficinaPerfisAdmin(id)
    if (!oficina) throw new AppError('Oficina não encontrada', 404)
    const maxUsuarios = PLANO_MAX_USUARIOS[input.plano]
    const adminIds = oficina.perfis.map(p => p.id)
    const updated = await adminRepository.ativarPlano(id, input.plano, maxUsuarios, adminIds)
    return { id: updated.id, nome: updated.nome, plano: updated.plano, maxUsuarios: updated.maxUsuarios }
  },

  async listarUsuarios(oficinaId?: string) {
    const where = oficinaId ? { oficinaId } : {}
    return adminRepository.listarUsuarios(where)
  },

  async atualizarUsuario(id: string, input: AtualizarUsuarioInput) {
    return adminRepository.atualizarUsuario(id, input as Record<string, unknown>)
  },

  async stats() {
    return adminRepository.stats()
  },
}
