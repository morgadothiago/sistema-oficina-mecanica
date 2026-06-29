import { prisma } from '../../lib/prisma'

export const convitesRepository = {
  async findOficinaComContagem(id: string) {
    return prisma.oficina.findUnique({
      where: { id },
      include: { _count: { select: { perfis: true } } },
    })
  },

  async findConviteUsado(email: string, oficinaId: string) {
    return prisma.convite.findFirst({ where: { email, oficinaId, usado: true } })
  },

  async criar(data: { email: string; papel: string; oficinaId: string; expiresAt: Date }) {
    return prisma.convite.create({ data })
  },

  async findByToken(token: string) {
    return prisma.convite.findUnique({
      where: { token },
      include: { oficina: { select: { nome: true } } },
    })
  },

  async findPerfilAtual(usuarioId: string) {
    return prisma.perfil.findUnique({ where: { id: usuarioId }, select: { oficinaId: true } })
  },

  async usarConvite(token: string, usuarioId: string, oficinaId: string, papel: string) {
    return prisma.$transaction(async (tx) => {
      const perfil = await tx.perfil.update({
        where: { id: usuarioId },
        data: { oficinaId, papel },
      })
      await tx.convite.update({ where: { token }, data: { usado: true } })
      return perfil
    })
  },

  async listarPorOficina(oficinaId: string) {
    return prisma.convite.findMany({
      where: { oficinaId },
      orderBy: { criadoEm: 'desc' },
    })
  },
}
