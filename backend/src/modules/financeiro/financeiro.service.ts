import { AppError } from '../../shared/errors/AppError'
import { CriarPagamentoInput, AtualizarPagamentoInput, ResumoFiltros, StatusPagamento } from './financeiro.types'
import { financeiroRepository } from './financeiro.repository'

function calcularStatus(valorPago: number, valorTotal: number): StatusPagamento {
  if (valorPago >= valorTotal) return 'pago'
  if (valorPago > 0) return 'parcial'
  return 'pendente'
}

export const financeiroService = {
  async resumo(filtros: ResumoFiltros, tenant: Record<string, unknown>) {
    const where: Record<string, unknown> = { ordem: { ...tenant } }
    if (filtros.inicio || filtros.fim) {
      const criadoEm: Record<string, Date> = {}
      if (filtros.inicio) criadoEm.gte = new Date(filtros.inicio)
      if (filtros.fim) criadoEm.lte = new Date(filtros.fim)
      where.criadoEm = criadoEm
    }
    const pags = await financeiroRepository.resumo(where)
    const receitaTotal = pags.reduce((acc, p) => acc + p.valorTotal, 0)
    const receitaPaga = pags.reduce((acc, p) => acc + p.valorPago, 0)
    return { receitaTotal, receitaPaga, receitaPendente: receitaTotal - receitaPaga, totalPagamentos: pags.length }
  },

  async listarPagamentos(tenant: Record<string, unknown>) {
    return financeiroRepository.listarPagamentos(tenant)
  },

  async criarPagamento(input: CriarPagamentoInput, tenant: Record<string, unknown>) {
    const os = await financeiroRepository.findOS(input.ordemId, tenant)
    if (!os) throw new AppError('OS não encontrada', 404)

    const valorPago = input.valorPago ?? 0
    const status = calcularStatus(valorPago, input.valorTotal)

    return financeiroRepository.criarPagamento({
      ...input,
      valorPago,
      status,
      dataPagamento: status === 'pago' ? new Date() : undefined,
    })
  },

  async atualizarPagamento(id: string, input: AtualizarPagamentoInput, tenant: Record<string, unknown>) {
    const atual = await financeiroRepository.findPagamento(id)
    if (!atual) throw new AppError('Pagamento não encontrado', 404)

    const tenantId = (tenant as { oficinaId?: string }).oficinaId
    if (atual.ordem.oficinaId !== tenantId) throw new AppError('Acesso negado', 403)

    const status = calcularStatus(input.valorPago, atual.valorTotal ?? atual.ordem.valorTotal ?? 0)

    return financeiroRepository.atualizarPagamento(id, {
      ...input,
      status,
      dataPagamento: status === 'pago' ? new Date() : null,
    })
  },
}
