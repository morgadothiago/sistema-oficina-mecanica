import { prisma } from '../../lib/prisma'

export const oficinasRepository = {
  async findById(id: string) {
    return prisma.oficina.findUnique({ where: { id } })
  },

  async criar(data: Record<string, unknown>) {
    return prisma.oficina.create({ data: data as Parameters<typeof prisma.oficina.create>[0]['data'] })
  },

  async atualizar(id: string, data: Record<string, unknown>) {
    return prisma.oficina.update({ where: { id }, data })
  },

  async upsertPerfil(usuarioId: string, nomeUsuario: string, oficinaId: string) {
    return prisma.perfil.upsert({
      where: { id: usuarioId },
      update: { oficinaId, papel: 'admin' },
      create: { id: usuarioId, nome: nomeUsuario, papel: 'admin', oficinaId },
    })
  },

  async setupTransaction(data: Record<string, unknown>, usuarioId: string, nomeUsuario: string) {
    return prisma.$transaction(async (tx) => {
      const oficina = await tx.oficina.create({ data: data as Parameters<typeof prisma.oficina.create>[0]['data'] })
      const perfil = await tx.perfil.upsert({
        where: { id: usuarioId },
        update: { oficinaId: oficina.id, papel: 'admin' },
        create: { id: usuarioId, nome: nomeUsuario, papel: 'admin', oficinaId: oficina.id },
      })
      return { oficina, perfil }
    })
  },
}
