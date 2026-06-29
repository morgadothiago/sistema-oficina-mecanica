import { prisma } from '../../lib/prisma'

export const veiculosRepository = {
  async listar(where: Record<string, unknown>) {
    return prisma.veiculo.findMany({
      where,
      include: { cliente: true, _count: { select: { ordens: true } } },
      orderBy: { criadoEm: 'desc' },
    })
  },

  async findById(id: string, tenantWhere: Record<string, unknown>) {
    return prisma.veiculo.findFirst({
      where: { id, ...tenantWhere },
      include: {
        cliente: true,
        ordens: { orderBy: { criadoEm: 'desc' }, take: 10 },
      },
    })
  },

  async findSimple(id: string, tenantWhere: Record<string, unknown>) {
    return prisma.veiculo.findFirst({ where: { id, ...tenantWhere } })
  },

  async criar(data: Record<string, unknown>) {
    return prisma.veiculo.create({
      data: data as Parameters<typeof prisma.veiculo.create>[0]['data'],
      include: { cliente: true },
    })
  },

  async atualizar(id: string, data: Record<string, unknown>) {
    return prisma.veiculo.update({ where: { id }, data, include: { cliente: true } })
  },

  async excluir(id: string) {
    return prisma.veiculo.delete({ where: { id } })
  },
}
