import { AppError } from '../../shared/errors/AppError'
import { STATUS_FLUXO, CriarOrdemInput, AtualizarOrdemInput, ItemOSInput, OrdemFiltros } from './ordens.types'
import { ordensRepository } from './ordens.repository'

function calcularTotal(itens: { quantidade: number; precoUnitario: number }[]) {
  return itens.reduce((acc, i) => acc + i.quantidade * i.precoUnitario, 0)
}

function formatarNumero(numero: number) {
  return `OS-${String(numero).padStart(4, '0')}`
}

function formatarOS(os: NonNullable<Awaited<ReturnType<typeof ordensRepository.findById>>>) {
  return { ...os, numeroFormatado: formatarNumero(os.numero), valorTotal: calcularTotal(os.itens) }
}

export const ordensService = {
  async listar(tenant: Record<string, unknown>, filtros: OrdemFiltros) {
    const where: Record<string, unknown> = { ...tenant }
    if (filtros.status) where.status = filtros.status
    if (filtros.veiculoId) where.veiculoId = filtros.veiculoId
    if (filtros.clienteId) where.veiculo = { clienteId: filtros.clienteId }
    const ordens = await ordensRepository.listar(where)
    return ordens.map(os => ({ ...os, numeroFormatado: formatarNumero(os.numero), valorTotal: calcularTotal(os.itens) }))
  },

  async getById(id: string, tenant: Record<string, unknown>) {
    const os = await ordensRepository.findById(id, tenant)
    if (!os) throw new AppError('OS não encontrada', 404)
    return formatarOS(os)
  },

  async criar(input: CriarOrdemInput, tenant: Record<string, unknown>) {
    const itens = input.itens ?? []

    for (const item of itens) {
      if (item.tipo === 'peca' && !item.pecaId) {
        throw new AppError('Item do tipo peça deve ter uma peça selecionada', 400)
      }
      if (item.tipo === 'peca' && item.pecaId) {
        const peca = await ordensRepository.findPeca(item.pecaId, tenant)
        if (!peca) throw new AppError(`Peça não encontrada: ${item.pecaId}`, 404)
        if (peca.quantidadeEstoque < item.quantidade) {
          throw new AppError(`Estoque insuficiente para: ${peca.nome} (disponível: ${peca.quantidadeEstoque})`, 400)
        }
      }
    }

    const data: Record<string, unknown> = { ...input, ...tenant }
    if (data.prazoEstimado) data.prazoEstimado = new Date(data.prazoEstimado as string)
    if (data.checklistEntrada === undefined) delete data.checklistEntrada
    delete data.itens

    const os = await ordensRepository.criarComItens(data, itens)
    return formatarOS(os!)
  },

  async atualizar(id: string, input: AtualizarOrdemInput, tenant: Record<string, unknown>) {
    const existing = await ordensRepository.findById(id, tenant)
    if (!existing) throw new AppError('OS não encontrada', 404)
    const data: Record<string, unknown> = { ...input }
    if (data.prazoEstimado) data.prazoEstimado = new Date(data.prazoEstimado as string)
    return ordensRepository.atualizar(id, data)
  },

  async atualizarStatus(id: string, novoStatus: string, tenant: Record<string, unknown>) {
    const os = await ordensRepository.findById(id, tenant)
    if (!os) throw new AppError('OS não encontrada', 404)

    const permitidos = (STATUS_FLUXO as Record<string, string[]>)[os.status] ?? []
    if (!permitidos.includes(novoStatus)) {
      throw new AppError(`Transição inválida: ${os.status} → ${novoStatus}`, 400)
    }
    if (novoStatus === 'cancelada' && (os as any).pagamento?.status === 'pago') {
      throw new AppError('OS com pagamento pago não pode ser cancelada', 400)
    }

    const data: Record<string, unknown> = { status: novoStatus }
    if (novoStatus === 'concluida') data.dataConclusao = new Date()
    return ordensRepository.atualizar(id, data)
  },

  async adicionarItem(ordemId: string, item: ItemOSInput, tenant: Record<string, unknown>) {
    const os = await ordensRepository.findById(ordemId, tenant)
    if (!os) throw new AppError('OS não encontrada', 404)

    if (item.tipo === 'peca' && item.pecaId) {
      const peca = await ordensRepository.findPeca(item.pecaId, tenant)
      if (!peca) throw new AppError('Peça não encontrada', 404)
      if (peca.quantidadeEstoque < item.quantidade) throw new AppError('Estoque insuficiente', 400)
      return ordensRepository.adicionarItemComEstoque(ordemId, { ...item, pecaId: item.pecaId })
    }
    return ordensRepository.adicionarItem(ordemId, item)
  },

  async removerItem(itemId: string, tenant: Record<string, unknown>) {
    const item = await ordensRepository.findItem(itemId)
    if (!item) throw new AppError('Item não encontrado', 404)

    const os = await ordensRepository.findById(item.ordemId, tenant)
    if (!os) throw new AppError('Acesso negado', 403)

    if (item.tipo === 'peca' && item.pecaId) {
      await ordensRepository.removerItemComEstoque(itemId, item.pecaId, item.quantidade)
    } else {
      await ordensRepository.removerItem(itemId)
    }
  },
}
