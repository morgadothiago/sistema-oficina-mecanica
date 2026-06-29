import { prisma } from '../../lib/prisma'

const MESES_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

function mesesAtras(n: number): Date {
  const d = new Date()
  d.setMonth(d.getMonth() - n)
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d
}

export const dashboardRepository = {
  async dados(tenant: Record<string, unknown>) {
    const inicioJanela = mesesAtras(5)

    const [
      totalOS, osAbertas, osEmAndamento, osConcluidas, osEntregues, osCanceladas,
      pagamentos, osRecentes, pagamentosMensais,
    ] = await Promise.all([
      prisma.ordemServico.count({ where: tenant }),
      prisma.ordemServico.count({ where: { ...tenant, status: 'aberta' } }),
      prisma.ordemServico.count({ where: { ...tenant, status: 'em_andamento' } }),
      prisma.ordemServico.count({ where: { ...tenant, status: 'concluida' } }),
      prisma.ordemServico.count({ where: { ...tenant, status: 'entregue' } }),
      prisma.ordemServico.count({ where: { ...tenant, status: 'cancelada' } }),
      prisma.pagamento.aggregate({
        where: { ordem: { ...tenant } },
        _sum: { valorTotal: true, valorPago: true },
      }),
      prisma.ordemServico.findMany({
        where: tenant,
        take: 10,
        orderBy: { criadoEm: 'desc' },
        include: { veiculo: { include: { cliente: true } }, pagamento: true, itens: true },
      }),
      prisma.pagamento.findMany({
        where: { ordem: { ...tenant }, dataPagamento: { gte: inicioJanela }, status: 'pago' },
        select: { valorPago: true, dataPagamento: true },
      }),
    ])

    return { totalOS, osAbertas, osEmAndamento, osConcluidas, osEntregues, osCanceladas, pagamentos, osRecentes, pagamentosMensais, MESES_PT, mesesAtras }
  },
}
