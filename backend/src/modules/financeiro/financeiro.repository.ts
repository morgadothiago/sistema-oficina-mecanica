import { prisma } from '../../lib/prisma'

export const financeiroRepository = {
  async resumo(where: Record<string, unknown>) {
    return prisma.pagamento.findMany({ where })
  },

  async listarPagamentos(tenantWhere: Record<string, unknown>) {
    return prisma.pagamento.findMany({
      where: { ordem: { ...tenantWhere } },
      orderBy: { criadoEm: 'desc' },
      include: { ordem: { include: { veiculo: { include: { cliente: true } } } } },
    })
  },

  async findOS(ordemId: string, tenantWhere: Record<string, unknown>) {
    return prisma.ordemServico.findFirst({ where: { id: ordemId, ...tenantWhere } })
  },

  async findPagamento(id: string) {
    return prisma.pagamento.findUnique({
      where: { id },
      include: { ordem: { select: { oficinaId: true, valorTotal: true } } },
    })
  },

  async criarPagamento(data: Record<string, unknown>) {
    return prisma.pagamento.create({ data: data as Parameters<typeof prisma.pagamento.create>[0]['data'] })
  },

  async atualizarPagamento(id: string, data: Record<string, unknown>) {
    return prisma.pagamento.update({ where: { id }, data })
  },
}
