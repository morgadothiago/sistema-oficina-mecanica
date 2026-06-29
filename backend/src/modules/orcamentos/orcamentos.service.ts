import { AppError } from '../../shared/errors/AppError'
import {
  STATUS_FLUXO,
  CriarOrcamentoInput,
  AtualizarOrcamentoInput,
  ConverterEmOSInput,
  OrcamentoFiltros,
} from './orcamentos.types'
import { orcamentosRepository } from './orcamentos.repository'
import { veiculosRepository } from '../veiculos/veiculos.repository'

function calcularTotal(itens: { quantidade: number; precoUnitario: number }[]) {
  return itens.reduce((acc, i) => acc + i.quantidade * i.precoUnitario, 0)
}

function formatarNumero(numero: number) {
  return `ORC-${String(numero).padStart(4, '0')}`
}

function formatarOrc(orc: NonNullable<Awaited<ReturnType<typeof orcamentosRepository.findById>>>) {
  return { ...orc, numeroFormatado: formatarNumero(orc.numero), valorTotal: calcularTotal(orc.itens) }
}

export const orcamentosService = {
  async listar(tenant: Record<string, unknown>, filtros: OrcamentoFiltros) {
    const where: Record<string, unknown> = { ...tenant }
    if (filtros.status) where.status = filtros.status
    if (filtros.veiculoId) where.veiculoId = filtros.veiculoId
    const orcs = await orcamentosRepository.listar(where)
    return orcs.map(formatarOrc)
  },

  async getById(id: string, tenant: Record<string, unknown>) {
    const orc = await orcamentosRepository.findById(id, tenant)
    if (!orc) throw new AppError('Orçamento não encontrado', 404)
    return formatarOrc(orc)
  },

  async criar(input: CriarOrcamentoInput, tenant: Record<string, unknown>) {
    const { veiculoId, validoAte, itens, ...rest } = input
    const oficinaId = (tenant as { oficinaId: string }).oficinaId

    const veiculo = await veiculosRepository.findSimple(veiculoId, tenant)
    if (!veiculo) throw new AppError('Veículo não encontrado', 404)

    const orc = await orcamentosRepository.criar({
      ...rest,
      veiculoId,
      oficinaId,
      ...(validoAte ? { validoAte: new Date(validoAte) } : {}),
      itens,
    })
    return formatarOrc(orc)
  },

  async atualizar(id: string, input: AtualizarOrcamentoInput, tenant: Record<string, unknown>) {
    const existing = await orcamentosRepository.findSimple(id, tenant)
    if (!existing) throw new AppError('Orçamento não encontrado', 404)
    if (!['rascunho', 'enviado'].includes(existing.status)) {
      throw new AppError('Orçamento não pode ser editado neste status', 400)
    }

    const { validoAte, ...dados } = input
    return orcamentosRepository.atualizar(id, {
      ...dados,
      ...(validoAte ? { validoAte: new Date(validoAte) } : {}),
    })
  },

  async atualizarStatus(id: string, novoStatus: string, tenant: Record<string, unknown>) {
    const orc = await orcamentosRepository.findSimple(id, tenant)
    if (!orc) throw new AppError('Orçamento não encontrado', 404)

    const permitidos = (STATUS_FLUXO as Record<string, string[]>)[orc.status] ?? []
    if (!permitidos.includes(novoStatus)) {
      throw new AppError(`Transição inválida: ${orc.status} → ${novoStatus}`, 400)
    }
    return orcamentosRepository.atualizarStatus(id, novoStatus)
  },

  async converterEmOS(id: string, input: ConverterEmOSInput, tenant: Record<string, unknown>) {
    const orc = await orcamentosRepository.findById(id, tenant)
    if (!orc) throw new AppError('Orçamento não encontrado', 404)
    if (orc.status !== 'aprovado') {
      throw new AppError('Apenas orçamentos aprovados podem ser convertidos', 400)
    }

    const os = await orcamentosRepository.converterEmOS(id, {
      veiculoId: orc.veiculoId,
      oficinaId: orc.oficinaId,
      descricaoProblema: orc.descricao,
      observacoes: orc.observacoes,
      ...(input.kmEntrada ? { kmEntrada: input.kmEntrada } : {}),
      itens: orc.itens.map(i => ({ ...i, tipo: i.tipo as 'peca' | 'servico' })),
    })

    return {
      ...os,
      numeroFormatado: `OS-${String(os.numero).padStart(4, '0')}`,
      valorTotal: calcularTotal(os.itens),
    }
  },

  async excluir(id: string, tenant: Record<string, unknown>) {
    const orc = await orcamentosRepository.findSimple(id, tenant)
    if (!orc) throw new AppError('Orçamento não encontrado', 404)
    if (orc.status === 'convertido') {
      throw new AppError('Orçamento convertido não pode ser excluído', 400)
    }
    return orcamentosRepository.excluir(id)
  },
}
