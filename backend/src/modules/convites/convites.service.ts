import { AppError } from '../../shared/errors/AppError'
import { CriarConviteInput } from './convites.types'
import { convitesRepository } from './convites.repository'

const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:5173'
const SETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000

export const convitesService = {
  async criar(input: CriarConviteInput, oficinaId: string) {
    const oficina = await convitesRepository.findOficinaComContagem(oficinaId)
    if (!oficina) throw new AppError('Oficina não encontrada', 404)
    if (oficina.plano === 'trial') throw new AppError('plano_trial_nao_permite_convites', 403)
    if (oficina._count.perfis >= oficina.maxUsuarios) throw new AppError('limite_usuarios_atingido', 403)

    const conviteUsado = await convitesRepository.findConviteUsado(input.email, oficinaId)
    if (conviteUsado) throw new AppError('email_ja_pertence_a_oficina', 409)

    const expiresAt = new Date(Date.now() + SETE_DIAS_MS)
    const convite = await convitesRepository.criar({ ...input, oficinaId, expiresAt })

    return {
      conviteUrl: `${FRONTEND_URL}/aceitar-convite/${convite.token}`,
      token: convite.token,
    }
  },

  async get(token: string) {
    const convite = await convitesRepository.findByToken(token)
    if (!convite) throw new AppError('Convite não encontrado', 404)
    const valido = !convite.usado && convite.expiresAt > new Date()
    return {
      email: convite.email,
      papel: convite.papel,
      nomeOficina: convite.oficina.nome,
      expiresAt: convite.expiresAt.toISOString(),
      valido,
    }
  },

  async usar(token: string, usuarioId: string, emailJwt?: string) {
    const convite = await convitesRepository.findByToken(token)
    if (!convite) throw new AppError('Convite não encontrado', 404)
    if (convite.usado) throw new AppError('convite_ja_usado', 410)
    if (convite.expiresAt <= new Date()) throw new AppError('convite_expirado', 410)
    if (emailJwt && emailJwt !== convite.email) throw new AppError('email_nao_corresponde_ao_convite', 403)

    const perfilAtual = await convitesRepository.findPerfilAtual(usuarioId)
    if (perfilAtual?.oficinaId) throw new AppError('usuario_ja_pertence_a_uma_oficina', 409)

    const perfil = await convitesRepository.usarConvite(token, usuarioId, convite.oficinaId, convite.papel)
    return { id: perfil.id, nome: perfil.nome, papel: perfil.papel, oficinaId: perfil.oficinaId }
  },

  async listar(oficinaId: string) {
    const convites = await convitesRepository.listarPorOficina(oficinaId)
    return convites.map(c => ({
      id: c.id, email: c.email, papel: c.papel, usado: c.usado,
      expiresAt: c.expiresAt.toISOString(), criadoEm: c.criadoEm.toISOString(),
    }))
  },
}
