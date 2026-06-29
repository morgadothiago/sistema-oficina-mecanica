import { prisma } from '../../lib/prisma'

export const adminRepository = {
  async listarOficinas() {
    return prisma.oficina.findMany({
      orderBy: { criadoEm: 'desc' },
      include: { _count: { select: { perfis: true, clientes: true, ordens: true } } },
    })
  },

  async findOficina(id: string) {
    return prisma.oficina.findUnique({
      where: { id },
      include: {
        perfis: { select: { id: true, nome: true, papel: true, criadoEm: true } },
        _count: { select: { clientes: true, veiculos: true, ordens: true, pecas: true } },
      },
    })
  },

  async findOficinaPerfisAdmin(id: string) {
    return prisma.oficina.findUnique({
      where: { id },
      include: { perfis: { where: { papel: 'admin' }, select: { id: true } } },
    })
  },

  async criarOficina(data: Record<string, unknown>) {
    return prisma.oficina.create({ data: data as Parameters<typeof prisma.oficina.create>[0]['data'] })
  },

  async atualizarOficina(id: string, data: Record<string, unknown>) {
    return prisma.oficina.update({ where: { id }, data })
  },

  async excluirOficina(id: string) {
    return prisma.$transaction(async (tx) => {
      const caixas = await tx.caixa.findMany({ where: { oficinaId: id }, select: { id: true } })
      await tx.movimentacaoCaixa.deleteMany({ where: { caixaId: { in: caixas.map(c => c.id) } } })
      await tx.caixa.deleteMany({ where: { oficinaId: id } })

      const ordens = await tx.ordemServico.findMany({ where: { oficinaId: id }, select: { id: true } })
      await tx.itemOS.deleteMany({ where: { ordemId: { in: ordens.map(o => o.id) } } })
      await tx.pagamento.deleteMany({ where: { ordemId: { in: ordens.map(o => o.id) } } })
      await tx.ordemServico.deleteMany({ where: { oficinaId: id } })

      await tx.veiculo.deleteMany({ where: { oficinaId: id } })
      await tx.cliente.deleteMany({ where: { oficinaId: id } })
      await tx.peca.deleteMany({ where: { oficinaId: id } })
      await tx.perfil.deleteMany({ where: { oficinaId: id } })
      await tx.oficina.delete({ where: { id } })
    })
  },

  async ativarPlano(id: string, plano: string, maxUsuarios: number, adminPerfilIds: string[]) {
    return prisma.$transaction(async (tx) => {
      const oficina = await tx.oficina.update({ where: { id }, data: { plano, maxUsuarios } })
      if (adminPerfilIds.length > 0) {
        await tx.trial.updateMany({
          where: { perfilId: { in: adminPerfilIds }, status: 'ativo' },
          data: { status: 'convertido' },
        })
      }
      return oficina
    })
  },

  async listarUsuarios(where: Record<string, unknown>) {
    return prisma.perfil.findMany({
      where,
      orderBy: { criadoEm: 'desc' },
      include: { oficina: { select: { id: true, nome: true } } },
    })
  },

  async atualizarUsuario(id: string, data: Record<string, unknown>) {
    return prisma.perfil.update({ where: { id }, data })
  },

  async stats() {
    const [totalOficinas, oficinasAtivas, totalUsuarios, totalOrdens, totalClientes] = await Promise.all([
      prisma.oficina.count(),
      prisma.oficina.count({ where: { ativa: true } }),
      prisma.perfil.count(),
      prisma.ordemServico.count(),
      prisma.cliente.count(),
    ])
    return { totalOficinas, oficinasAtivas, totalUsuarios, totalOrdens, totalClientes }
  },
}
