import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'

export async function getDashboard(req: Request, res: Response) {
  try {
    const [
      totalOS,
      osAbertas,
      osEmAndamento,
      osConcluidas,
      osEntregues,
      osCanceladas,
      pagamentos,
      osRecentes,
    ] = await Promise.all([
      prisma.ordemServico.count(),
      prisma.ordemServico.count({ where: { status: 'aberta' } }),
      prisma.ordemServico.count({ where: { status: 'em_andamento' } }),
      prisma.ordemServico.count({ where: { status: 'concluida' } }),
      prisma.ordemServico.count({ where: { status: 'entregue' } }),
      prisma.ordemServico.count({ where: { status: 'cancelada' } }),
      prisma.pagamento.aggregate({
        _sum: { valorTotal: true, valorPago: true },
      }),
      prisma.ordemServico.findMany({
        take: 10,
        orderBy: { criadoEm: 'desc' },
        include: {
          veiculo: { include: { cliente: true } },
          pagamento: true,
          itens: true,
        },
      }),
    ])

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
        { status: 'Abertas', quantidade: osAbertas, cor: '#3b82f6' },
        { status: 'Em andamento', quantidade: osEmAndamento, cor: '#f59e0b' },
        { status: 'Concluídas', quantidade: osConcluidas, cor: '#10b981' },
        { status: 'Entregues', quantidade: osEntregues, cor: '#6b7280' },
        { status: 'Canceladas', quantidade: osCanceladas, cor: '#ef4444' },
      ],
      osRecentes: osRecentesFormatadas,
    })
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao carregar dashboard' })
  }
}
