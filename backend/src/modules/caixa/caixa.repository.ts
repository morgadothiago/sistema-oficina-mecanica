import { prisma } from '../../lib/prisma'
import { CriarMovimentacaoInput } from './caixa.types'

export const caixaRepository = {
  async findAberto(tenantWhere: Record<string, unknown>) {
    return prisma.caixa.findFirst({
      where: { status: 'aberto', ...tenantWhere },
    })
  },

  async findAbertoComMovimentacoes(tenantWhere: Record<string, unknown>) {
    return prisma.caixa.findFirst({
      where: { status: 'aberto', ...tenantWhere },
      include: { movimentacoes: { orderBy: { dataHora: 'desc' } } },
    })
  },

  async criar(data: Record<string, unknown>) {
    return prisma.caixa.create({ data: data as Parameters<typeof prisma.caixa.create>[0]['data'] })
  },

  async fechar(id: string, saldoFinal: number, observacoes?: string) {
    return prisma.caixa.update({
      where: { id },
      data: { status: 'fechado', saldoFinal, dataFechamento: new Date(), observacoes },
    })
  },

  async criarMovimentacao(caixaId: string, data: CriarMovimentacaoInput) {
    return prisma.movimentacaoCaixa.create({ data: { ...data, caixaId } })
  },

  async extrato(where: Record<string, unknown>) {
    return prisma.movimentacaoCaixa.findMany({
      where,
      orderBy: { dataHora: 'desc' },
      include: { caixa: { select: { id: true, status: true } } },
    })
  },

  async historicoCaixas(tenantWhere: Record<string, unknown>) {
    return prisma.caixa.findMany({
      where: { status: 'fechado', ...tenantWhere },
      orderBy: { dataFechamento: 'desc' },
      include: { movimentacoes: { select: { tipo: true, valor: true } } },
    })
  },
}
