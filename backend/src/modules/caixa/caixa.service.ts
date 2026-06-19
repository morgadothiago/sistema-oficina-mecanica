import { AppError } from '../../shared/errors/AppError'
import { AbrirCaixaInput, FecharCaixaInput, CriarMovimentacaoInput, ExtratoFiltros } from './caixa.types'
import { caixaRepository } from './caixa.repository'

function calcularSaldos(movimentacoes: { tipo: string; valor: number }[]) {
  const totalEntradas = movimentacoes
    .filter(m => m.tipo === 'entrada')
    .reduce((acc, m) => acc + m.valor, 0)
  const totalSaidas = movimentacoes
    .filter(m => m.tipo === 'saida')
    .reduce((acc, m) => acc + m.valor, 0)
  return { totalEntradas, totalSaidas }
}

export const caixaService = {
  async abrir(input: AbrirCaixaInput, tenant: Record<string, unknown>) {
    const aberto = await caixaRepository.findAberto(tenant)
    if (aberto) throw new AppError('Já existe um caixa aberto. Feche-o antes de abrir outro.', 400)
    return caixaRepository.criar({ saldoInicial: input.saldoInicial ?? 0, observacoes: input.observacoes, ...tenant })
  },

  async fechar(input: FecharCaixaInput, tenant: Record<string, unknown>) {
    const caixa = await caixaRepository.findAbertoComMovimentacoes(tenant)
    if (!caixa) throw new AppError('Nenhum caixa aberto', 400)

    const { totalEntradas, totalSaidas } = calcularSaldos(caixa.movimentacoes)
    const saldoFinal = caixa.saldoInicial + totalEntradas - totalSaidas

    return caixaRepository.fechar(caixa.id, saldoFinal, input.observacoes)
  },

  async atual(tenant: Record<string, unknown>) {
    const caixa = await caixaRepository.findAbertoComMovimentacoes(tenant)
    if (!caixa) return null

    const { totalEntradas, totalSaidas } = calcularSaldos(caixa.movimentacoes)
    return { ...caixa, totalEntradas, totalSaidas, saldoAtual: caixa.saldoInicial + totalEntradas - totalSaidas }
  },

  async criarMovimentacao(input: CriarMovimentacaoInput, tenant: Record<string, unknown>) {
    const caixa = await caixaRepository.findAberto(tenant)
    if (!caixa) throw new AppError('Nenhum caixa aberto', 400)
    return caixaRepository.criarMovimentacao(caixa.id, input)
  },

  async extrato(filtros: ExtratoFiltros, tenant: Record<string, unknown>) {
    const where: Record<string, unknown> = { caixa: tenant }
    if (filtros.inicio || filtros.fim) {
      const dataHora: Record<string, Date> = {}
      if (filtros.inicio) dataHora.gte = new Date(filtros.inicio)
      if (filtros.fim) dataHora.lte = new Date(filtros.fim)
      where.dataHora = dataHora
    }
    return caixaRepository.extrato(where)
  },

  async historico(tenant: Record<string, unknown>) {
    const caixas = await caixaRepository.historicoCaixas(tenant)
    return caixas.map(c => {
      const { totalEntradas, totalSaidas } = calcularSaldos(c.movimentacoes)
      return { ...c, totalEntradas, totalSaidas }
    })
  },
}
