import { prisma } from '../../lib/prisma'

export const pecasRepository = {
  async listar(where: Record<string, unknown>) {
    return prisma.peca.findMany({ where, orderBy: { nome: 'asc' } })
  },

  async findById(id: string, tenantWhere: Record<string, unknown>) {
    return prisma.peca.findFirst({ where: { id, ...tenantWhere } })
  },

  async criar(data: Record<string, unknown>) {
    return prisma.peca.create({ data: data as Parameters<typeof prisma.peca.create>[0]['data'] })
  },

  async atualizar(id: string, data: Record<string, unknown>) {
    return prisma.peca.update({ where: { id }, data })
  },

  async ajustarEstoque(id: string, tipo: 'entrada' | 'saida', quantidade: number) {
    return prisma.peca.update({
      where: { id },
      data: {
        quantidadeEstoque: tipo === 'entrada' ? { increment: quantidade } : { decrement: quantidade },
      },
    })
  },

  async excluir(id: string) {
    return prisma.peca.delete({ where: { id } })
  },
}
