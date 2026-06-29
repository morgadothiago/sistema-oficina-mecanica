import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { tenantFilter } from '../lib/tenantFilter'

function mesesAtras(n: number): Date {
  const d = new Date()
  d.setMonth(d.getMonth() - n)
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d
}

const MESES_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

export async function getDashboard(req: Request, res: Response) {
  try {
    const tenant = tenantFilter(req)

    // Últimos 6 meses para faturamento
    const inicioJanela = mesesAtras(5)

    const [
      totalOS,
      osAbertas,
      osEmAndamento,
      osConcluidas,
      osEntregues,
      osCanceladas,
      pagamentos,
      osRecentes,
      pagamentosMensais,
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
        include: {
          veiculo: { include: { cliente: true } },
          pagamento: true,
          itens: true,
        },
      }),
      prisma.pagamento.findMany({
        where: {
          ordem: { ...tenant },
          dataPagamento: { gte: inicioJanela },
          status: 'pago',
        },
        select: { valorPago: true, dataPagamento: true },
      }),
    ])

    // Agrupa faturamento por mês (últimos 6)
    const faturamentoMap: Record<string, number> = {}
    for (let i = 5; i >= 0; i--) {
      const d = mesesAtras(i)
      const chave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      faturamentoMap[chave] = 0
    }
    for (const p of pagamentosMensais) {
      if (!p.dataPagamento) continue
      const d = new Date(p.dataPagamento)
      const chave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      if (chave in faturamentoMap) faturamentoMap[chave] += p.valorPago
    }
    const faturamentoMensal = Object.entries(faturamentoMap).map(([chave, valor]) => {
      const [, mes] = chave.split('-')
      return { mes: MESES_PT[parseInt(mes) - 1], valor: Math.round(valor * 100) / 100 }
    })

    const osRecentesFormatadas = osRecentes.map((os) => ({
      id: os.id,
      numero: `OS-${String(os.numero).padStart(4, '0')}`,
      status: os.status,
      cliente: os.veiculo.cliente.nome,
      veiculo: `${os.veiculo.marca} ${os.veiculo.modelo} (${os.veiculo.placa})`,
      valorTotal: os.itens.reduce((acc, item) => acc + item.quantidade * item.precoUnitario, 0),
      dataEntrada: os.dataEntrada,
    }))

    return res.json({
      cards: {
        totalOS,
        osAbertas,
        osEmAndamento,
        osConcluidas: osConcluidas + osEntregues,
        receitaTotal: pagamentos._sum.valorTotal ?? 0,
        receitaPendente: (pagamentos._sum.valorTotal ?? 0) - (pagamentos._sum.valorPago ?? 0),
      },
      grafico: [
        { status: 'Abertas',     quantidade: osAbertas,      cor: '#3b82f6' },
        { status: 'Andamento',   quantidade: osEmAndamento,  cor: '#f59e0b' },
        { status: 'Concluídas',  quantidade: osConcluidas,   cor: '#10b981' },
        { status: 'Entregues',   quantidade: osEntregues,    cor: '#6b7280' },
        { status: 'Canceladas',  quantidade: osCanceladas,   cor: '#ef4444' },
      ],
      faturamentoMensal,
      osRecentes: osRecentesFormatadas,
    })
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao carregar dashboard' })
  }
}
