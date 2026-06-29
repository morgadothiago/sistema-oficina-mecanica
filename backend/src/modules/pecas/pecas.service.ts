import { AppError } from '../../shared/errors/AppError'
import { CriarPecaInput, AtualizarPecaInput, AjustarEstoqueInput, PecaFiltros } from './pecas.types'
import { pecasRepository } from './pecas.repository'

function comFlag(peca: { quantidadeEstoque: number; estoqueMinimo: number }) {
  return { ...peca, estoqueAbaixoMinimo: peca.quantidadeEstoque < peca.estoqueMinimo }
}

export const pecasService = {
  async listar(tenant: Record<string, unknown>, filtros: PecaFiltros) {
    const where: Record<string, unknown> = { ...tenant }
    if (filtros.busca) {
      where.OR = [
        { nome: { contains: filtros.busca, mode: 'insensitive' } },
        { codigo: { contains: filtros.busca, mode: 'insensitive' } },
      ]
    }
    const pecas = await pecasRepository.listar(where)
    return pecas.map(comFlag)
  },

  async estoqueBaixo(tenant: Record<string, unknown>) {
    const pecas = await pecasRepository.listar(tenant)
    return pecas.filter(p => p.quantidadeEstoque < p.estoqueMinimo).map(p => ({ ...comFlag(p), estoqueAbaixoMinimo: true }))
  },

  async getById(id: string, tenant: Record<string, unknown>) {
    const peca = await pecasRepository.findById(id, tenant)
    if (!peca) throw new AppError('Peça não encontrada', 404)
    return comFlag(peca)
  },

  async criar(input: CriarPecaInput, tenant: Record<string, unknown>) {
    const peca = await pecasRepository.criar({ ...input, ...tenant })
    return comFlag(peca)
  },

  async atualizar(id: string, input: AtualizarPecaInput, tenant: Record<string, unknown>) {
    const existing = await pecasRepository.findById(id, tenant)
    if (!existing) throw new AppError('Peça não encontrada', 404)
    const peca = await pecasRepository.atualizar(id, input as Record<string, unknown>)
    return comFlag(peca)
  },

  async ajustarEstoque(id: string, input: AjustarEstoqueInput, tenant: Record<string, unknown>) {
    const existing = await pecasRepository.findById(id, tenant)
    if (!existing) throw new AppError('Peça não encontrada', 404)
    if (input.tipo === 'saida' && existing.quantidadeEstoque < input.quantidade) {
      throw new AppError(`Estoque insuficiente (disponível: ${existing.quantidadeEstoque})`, 400)
    }
    const peca = await pecasRepository.ajustarEstoque(id, input.tipo, input.quantidade)
    return comFlag(peca)
  },

  async excluir(id: string, tenant: Record<string, unknown>) {
    const existing = await pecasRepository.findById(id, tenant)
    if (!existing) throw new AppError('Peça não encontrada', 404)
    return pecasRepository.excluir(id)
  },
}
