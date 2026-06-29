import { prisma } from '../../lib/prisma'

export const clientesRepository = {
  async listar(where: Record<string, unknown>) {
    return prisma.cliente.findMany({
      where,
      include: { _count: { select: { veiculos: true } } },
      orderBy: { nome: 'asc' },
    })
  },

  async findById(id: string, tenantWhere: Record<string, unknown>) {
    return prisma.cliente.findFirst({
      where: { id, ...tenantWhere },
      include: {
        veiculos: {
          include: { ordens: { orderBy: { criadoEm: 'desc' } } },
        },
      },
    })
  },

  async criar(data: Record<string, unknown>) {
    return prisma.cliente.create({ data: data as Parameters<typeof prisma.cliente.create>[0]['data'] })
  },

  async atualizar(id: string, data: Record<string, unknown>) {
    return prisma.cliente.update({ where: { id }, data })
  },

  async excluir(id: string) {
    return prisma.cliente.delete({ where: { id } })
  },

  async countOrdens(clienteId: string) {
    return prisma.ordemServico.count({ where: { veiculo: { clienteId } } })
  },
}
