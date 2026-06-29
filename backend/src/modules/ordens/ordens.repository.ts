import { prisma } from '../../lib/prisma'
import { ItemOSInput } from './ordens.types'

export const ordensRepository = {
  async listar(where: Record<string, unknown>) {
    return prisma.ordemServico.findMany({
      where,
      orderBy: { criadoEm: 'desc' },
      include: { veiculo: { include: { cliente: true } }, itens: true, pagamento: true },
    })
  },

  async findById(id: string, tenantWhere: Record<string, unknown>) {
    return prisma.ordemServico.findFirst({
      where: { id, ...tenantWhere },
      include: {
        veiculo: { include: { cliente: true } },
        itens: { include: { peca: true } },
        pagamento: true,
      },
    })
  },

  async criarComItens(data: Record<string, unknown>, itens: ItemOSInput[]) {
    return prisma.$transaction(async (tx) => {
      const ordem = await tx.ordemServico.create({ data: data as Parameters<typeof prisma.ordemServico.create>[0]['data'] })

      if (itens.length > 0) {
        await tx.itemOS.createMany({ data: itens.map(i => ({ ordemId: ordem.id, ...i })) })
      }

      for (const item of itens) {
        if (item.tipo === 'peca' && item.pecaId) {
          await tx.peca.update({
            where: { id: item.pecaId },
            data: { quantidadeEstoque: { decrement: item.quantidade } },
          })
        }
      }

      return tx.ordemServico.findUnique({
        where: { id: ordem.id },
        include: { veiculo: { include: { cliente: true } }, itens: { include: { peca: true } }, pagamento: true },
      })
    }, { maxWait: 10000, timeout: 15000 })
  },

  async atualizar(id: string, data: Record<string, unknown>) {
    return prisma.ordemServico.update({ where: { id }, data })
  },

  async findPeca(pecaId: string, tenantWhere: Record<string, unknown>) {
    return prisma.peca.findFirst({ where: { id: pecaId, ...tenantWhere } })
  },

  async findItem(itemId: string) {
    return prisma.itemOS.findUnique({ where: { id: itemId } })
  },

  async adicionarItem(ordemId: string, item: ItemOSInput) {
    return prisma.itemOS.create({ data: { ordemId, ...item } })
  },

  async adicionarItemComEstoque(ordemId: string, item: ItemOSInput & { pecaId: string }) {
    const [created] = await prisma.$transaction([
      prisma.itemOS.create({ data: { ordemId, ...item } }),
      prisma.peca.update({
        where: { id: item.pecaId },
        data: { quantidadeEstoque: { decrement: item.quantidade } },
      }),
    ])
    return created
  },

  async removerItem(itemId: string) {
    return prisma.itemOS.delete({ where: { id: itemId } })
  },

  async removerItemComEstoque(itemId: string, pecaId: string, quantidade: number) {
    await prisma.$transaction([
      prisma.itemOS.delete({ where: { id: itemId } }),
      prisma.peca.update({ where: { id: pecaId }, data: { quantidadeEstoque: { increment: quantidade } } }),
    ])
  },
}
