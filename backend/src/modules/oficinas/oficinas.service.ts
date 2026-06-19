import { AppError } from '../../shared/errors/AppError'
import { oficinasRepository } from './oficinas.repository'

export const oficinasService = {
  async setup(input: { nome: string; nomeUsuario: string; cnpj?: string; telefone?: string; endereco?: string }, usuarioId: string, jaTemOficina: boolean) {
    if (jaTemOficina) throw new AppError('Usuário já está associado a uma oficina', 409)
    const { nomeUsuario, ...dadosOficina } = input
    return oficinasRepository.setupTransaction(dadosOficina as Record<string, unknown>, usuarioId, nomeUsuario)
  },

  async getMinha(oficinaId: string | undefined) {
    if (!oficinaId) throw new AppError('Sem oficina associada', 403)
    const oficina = await oficinasRepository.findById(oficinaId)
    if (!oficina) throw new AppError('Oficina não encontrada', 404)
    return oficina
  },

  async atualizar(oficinaId: string, data: Record<string, unknown>) {
    return oficinasRepository.atualizar(oficinaId, data)
  },

  async atualizarBranding(oficinaId: string, data: Record<string, unknown>) {
    return oficinasRepository.atualizar(oficinaId, data)
  },
}
