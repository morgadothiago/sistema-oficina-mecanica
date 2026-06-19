import { prisma } from '../../lib/prisma'
import { ItemOrcamentoInput } from './orcamentos.types'

const incluirDetalhes = {
  veiculo: { include: { cliente: true } },
  itens: true,
} as const

export const orcamentosRepository = {
  async listar(where: Record<string, unknown>) {
    return prisma.orcamento.findMany({
      where,
      orderBy: { criadoEm: 'desc' },
      include: incluirDetalhes,
    })
  },

  async findById(id: string, tenantWhere: Record<string, unknown>) {
    return prisma.orcamento.findFirst({
      where: { id, ...tenantWhere },
      include: incluirDetalhes,
    })
  },

  async findSimple(id: string, tenantWhere: Record<string, unknown>) {
    return prisma.orcamento.findFirst({ where: { id, ...tenantWhere } })
  },

  async criar(data: {
    veiculoId: string
    oficinaId: string
    descricao: string
    observacoes?: string
    validoAte?: Date
    itens?: ItemOrcamentoInput[]
  }) {
    const { itens, ...rest } = data
    return prisma.orcamento.create({
      data: {
        ...rest,
        itens: itens?.length ? { createMany: { data: itens } } : undefined,
      },
      include: incluirDetalhes,
    })
  },

  async atualizar(id: string, data: Record<string, unknown>) {
    return prisma.orcamento.update({ where: { id }, data })
  },

  async atualizarStatus(id: string, status: string) {
    return prisma.orcamento.update({ where: { id }, data: { status } })
  },

  async converterEmOS(orcamentoId: string, data: {
    veiculoId: string
    oficinaId: string
    descricaoProblema: string
    observacoes?: string | null
    kmEntrada?: number
    itens: ItemOrcamentoInput[]
  }) {
    return prisma.$transaction(async (tx) => {
      const { itens, ...osData } = data
      const ordem = await tx.ordemServico.create({
        data: {
          ...osData,
          itens: itens.length ? {
            createMany: {
              data: itens.map(i => ({
                tipo: i.tipo,
                descricao: i.descricao,
                quantidade: i.quantidade,
                precoUnitario: i.precoUnitario,
              })),
            },
          } : undefined,
        },
        include: { veiculo: { include: { cliente: true } }, itens: true },
      })
      await tx.orcamento.update({ where: { id: orcamentoId }, data: { status: 'convertido' } })
      return ordem
    })
  },

  async excluir(id: string) {
    return prisma.orcamento.delete({ where: { id } })
  },
}
