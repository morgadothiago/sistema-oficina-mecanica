import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { prisma } from './lib/prisma'

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL ?? 'https://gpzoewuxbexlpuumxbbn.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

async function criarOuBuscarUsuario(email: string, senha: string, nome: string, papel: string, oficinaId?: string) {
  // Try to find existing user first
  const { data: existingList } = await supabaseAdmin.auth.admin.listUsers()
  const existing = existingList?.users.find(u => u.email === email)

  let userId: string

  if (existing) {
    console.log(`→ Usuário já existe: ${email}`)
    userId = existing.id
  } else {
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true,
    })
    if (error) {
      console.error(`Erro ao criar ${email}:`, error.message)
      return null
    }
    userId = data.user.id
    console.log(`✓ Usuário criado: ${email} / ${senha}`)
  }

  await prisma.perfil.upsert({
    where: { id: userId },
    update: { nome, papel, oficinaId: oficinaId ?? null },
    create: { id: userId, nome, papel, ...(oficinaId ? { oficinaId } : {}) },
  })

  return userId
}

async function main() {
  console.log('\n🔧 Seed de demonstração — Oficina Mecânica\n')

  // ── Oficina ──────────────────────────────────────────────────────────────────
  const oficina = await prisma.oficina.upsert({
    where: { id: 'seed-oficina-demo' },
    update: { nome: 'Auto Center Silva', plano: 'trial', maxUsuarios: 5, ativa: true },
    create: {
      id: 'seed-oficina-demo',
      nome: 'Auto Center Silva',
      cnpj: '12.345.678/0001-90',
      telefone: '(11) 99999-0001',
      endereco: 'Av. Paulista, 1000 - São Paulo/SP',
      corPrimaria: '#2563eb',
      corSecundaria: '#1e40af',
      plano: 'trial',
      maxUsuarios: 5,
      ativa: true,
    },
  })
  console.log(`✓ Oficina: ${oficina.nome} (${oficina.id})`)

  // ── Usuários ─────────────────────────────────────────────────────────────────
  await criarOuBuscarUsuario('superadmin@saas.com', 'SuperAdmin@123', 'Super Admin', 'super_admin')
  const adminId = await criarOuBuscarUsuario('admin@oficina.com', 'Admin@123', 'Carlos Silva (Admin)', 'admin', oficina.id)
  await criarOuBuscarUsuario('atendente@oficina.com', 'Atendente@123', 'Ana Lima (Atendente)', 'atendente', oficina.id)

  // Trial para o admin
  if (adminId) {
    const trialFim = new Date()
    trialFim.setDate(trialFim.getDate() + 25)
    await prisma.trial.upsert({
      where: { perfilId: adminId },
      update: { fim: trialFim, status: 'ativo' },
      create: {
        perfilId: adminId,
        cpfCnpj: '123.456.789-00',
        tipo: 'cnpj',
        fim: trialFim,
        status: 'ativo',
      },
    })
    console.log(`✓ Trial ativo: 25 dias restantes`)
  }

  // ── Peças em estoque ──────────────────────────────────────────────────────────
  const pecasData = [
    { nome: 'Filtro de óleo', codigo: 'FO-001', precoCusto: 18, precoVenda: 35, quantidadeEstoque: 20, estoqueMinimo: 5 },
    { nome: 'Filtro de ar', codigo: 'FA-002', precoCusto: 22, precoVenda: 45, quantidadeEstoque: 15, estoqueMinimo: 5 },
    { nome: 'Pastilha de freio dianteira', codigo: 'PF-003', precoCusto: 65, precoVenda: 120, quantidadeEstoque: 8, estoqueMinimo: 2 },
    { nome: 'Correia dentada', codigo: 'CD-004', precoCusto: 85, precoVenda: 160, quantidadeEstoque: 6, estoqueMinimo: 2 },
    { nome: 'Vela de ignição NGK', codigo: 'VI-005', precoCusto: 25, precoVenda: 55, quantidadeEstoque: 30, estoqueMinimo: 8 },
    { nome: 'Óleo 5W30 sintético (1L)', codigo: 'OL-006', precoCusto: 28, precoVenda: 48, quantidadeEstoque: 40, estoqueMinimo: 10 },
    { nome: 'Fluido de freio DOT4', codigo: 'FF-007', precoCusto: 18, precoVenda: 35, quantidadeEstoque: 12, estoqueMinimo: 3 },
    { nome: 'Amortecedor dianteiro', codigo: 'AM-008', precoCusto: 220, precoVenda: 380, quantidadeEstoque: 4, estoqueMinimo: 1 },
  ]

  const pecas: Record<string, string> = {}
  for (const p of pecasData) {
    const peca = await prisma.peca.upsert({
      where: { codigo_oficinaId: { codigo: p.codigo, oficinaId: oficina.id } },
      update: { ...p },
      create: { ...p, unidade: 'un', descricao: null, oficinaId: oficina.id },
    })
    pecas[p.codigo] = peca.id
  }
  console.log(`✓ ${pecasData.length} peças no estoque`)

  // ── Clientes e Veículos ───────────────────────────────────────────────────────
  const clientesData = [
    {
      nome: 'João Pereira', telefone: '(11) 98765-4321', email: 'joao@email.com', cpf: '111.222.333-44',
      veiculo: { placa: 'ABC-1234', marca: 'Volkswagen', modelo: 'Gol', ano: 2018, cor: 'Branco', km: 87500 },
    },
    {
      nome: 'Maria Santos', telefone: '(11) 91234-5678', email: 'maria@email.com', cpf: '222.333.444-55',
      veiculo: { placa: 'DEF-5678', marca: 'Fiat', modelo: 'Uno', ano: 2015, cor: 'Prata', km: 143200 },
    },
    {
      nome: 'Roberto Lima', telefone: '(11) 97654-3210', email: null, cpf: '333.444.555-66',
      veiculo: { placa: 'GHI-9012', marca: 'Chevrolet', modelo: 'Onix', ano: 2020, cor: 'Preto', km: 45000 },
    },
    {
      nome: 'Fernanda Costa', telefone: '(11) 96543-2109', email: 'fernanda@email.com', cpf: '444.555.666-77',
      veiculo: { placa: 'JKL-3456', marca: 'Toyota', modelo: 'Corolla', ano: 2019, cor: 'Prata', km: 62000 },
    },
    {
      nome: 'Marcos Oliveira', telefone: '(11) 95432-1098', email: null, cpf: '555.666.777-88',
      veiculo: { placa: 'MNO-7890', marca: 'Honda', modelo: 'Civic', ano: 2021, cor: 'Azul', km: 28000 },
    },
  ]

  const veiculoIds: string[] = []
  const clienteMap: Record<string, { cliente: any; veiculo: any }> = {}

  for (const c of clientesData) {
    const cliente = await prisma.cliente.upsert({
      where: { cpf_oficinaId: { cpf: c.cpf!, oficinaId: oficina.id } },
      update: { nome: c.nome, telefone: c.telefone, email: c.email },
      create: { nome: c.nome, telefone: c.telefone, email: c.email, cpf: c.cpf, oficinaId: oficina.id },
    })

    const veiculo = await prisma.veiculo.upsert({
      where: { placa_oficinaId: { placa: c.veiculo.placa, oficinaId: oficina.id } },
      update: { km: c.veiculo.km },
      create: { ...c.veiculo, clienteId: cliente.id, oficinaId: oficina.id },
    })

    veiculoIds.push(veiculo.id)
    clienteMap[veiculo.id] = { cliente, veiculo }
  }
  console.log(`✓ ${clientesData.length} clientes e veículos`)

  // ── Ordens de Serviço ─────────────────────────────────────────────────────────
  const ordensExistentes = await prisma.ordemServico.count({ where: { oficinaId: oficina.id } })
  if (ordensExistentes > 0) {
    console.log(`→ Ordens já existem (${ordensExistentes}), pulando criação`)
  } else {
    const agora = new Date()
    const diasAtras = (n: number) => new Date(agora.getTime() - n * 24 * 60 * 60 * 1000)

    const ordensData = [
      // OS entregue - João / Gol
      {
        veiculoId: veiculoIds[0], status: 'entregue', descricaoProblema: 'Troca de óleo e filtros de revisão',
        kmEntrada: 87000, dataEntrada: diasAtras(15), dataConclusao: diasAtras(14),
        itens: [
          { tipo: 'servico', descricao: 'Mão de obra - Troca de óleo', quantidade: 1, precoUnitario: 80 },
          { tipo: 'peca', descricao: 'Filtro de óleo', quantidade: 1, precoUnitario: 35, pecaId: pecas['FO-001'] },
          { tipo: 'peca', descricao: 'Filtro de ar', quantidade: 1, precoUnitario: 45, pecaId: pecas['FA-002'] },
          { tipo: 'peca', descricao: 'Óleo 5W30 sintético (1L)', quantidade: 4, precoUnitario: 48, pecaId: pecas['OL-006'] },
        ],
        pagamento: { status: 'pago', formaPagamento: 'pix', valorPago: 352, dataPagamento: diasAtras(14) },
      },
      // OS entregue - Maria / Uno
      {
        veiculoId: veiculoIds[1], status: 'entregue', descricaoProblema: 'Barulho estranho no freio dianteiro',
        kmEntrada: 143000, dataEntrada: diasAtras(10), dataConclusao: diasAtras(8),
        itens: [
          { tipo: 'servico', descricao: 'Mão de obra - Revisão sistema de freios', quantidade: 1, precoUnitario: 150 },
          { tipo: 'peca', descricao: 'Pastilha de freio dianteira', quantidade: 1, precoUnitario: 120, pecaId: pecas['PF-003'] },
        ],
        pagamento: { status: 'pago', formaPagamento: 'cartao_debito', valorPago: 270, dataPagamento: diasAtras(8) },
      },
      // OS concluida - Roberto / Onix
      {
        veiculoId: veiculoIds[2], status: 'concluida', descricaoProblema: 'Revisão completa - 45.000 km',
        kmEntrada: 45000, dataEntrada: diasAtras(3), dataConclusao: diasAtras(1),
        itens: [
          { tipo: 'servico', descricao: 'Mão de obra - Revisão 45k km', quantidade: 1, precoUnitario: 220 },
          { tipo: 'peca', descricao: 'Filtro de óleo', quantidade: 1, precoUnitario: 35, pecaId: pecas['FO-001'] },
          { tipo: 'peca', descricao: 'Filtro de ar', quantidade: 1, precoUnitario: 45, pecaId: pecas['FA-002'] },
          { tipo: 'peca', descricao: 'Vela de ignição NGK', quantidade: 4, precoUnitario: 55, pecaId: pecas['VI-005'] },
          { tipo: 'peca', descricao: 'Óleo 5W30 sintético (1L)', quantidade: 4, precoUnitario: 48, pecaId: pecas['OL-006'] },
        ],
        pagamento: { status: 'pendente', formaPagamento: 'dinheiro', valorPago: 0 },
      },
      // OS em_andamento - Fernanda / Corolla
      {
        veiculoId: veiculoIds[3], status: 'em_andamento', descricaoProblema: 'Troca de correia dentada e tensor',
        kmEntrada: 61800, dataEntrada: diasAtras(1),
        itens: [
          { tipo: 'servico', descricao: 'Mão de obra - Troca correia dentada', quantidade: 1, precoUnitario: 280 },
          { tipo: 'peca', descricao: 'Correia dentada', quantidade: 1, precoUnitario: 160, pecaId: pecas['CD-004'] },
        ],
      },
      // OS em_andamento - Marcos / Civic
      {
        veiculoId: veiculoIds[4], status: 'em_andamento', descricaoProblema: 'Suspensão batendo - verificar amortecedores',
        kmEntrada: 27900, dataEntrada: diasAtras(1),
        itens: [
          { tipo: 'servico', descricao: 'Diagnóstico - Suspensão', quantidade: 1, precoUnitario: 100 },
        ],
      },
      // OS aberta - João / Gol (segunda visita)
      {
        veiculoId: veiculoIds[0], status: 'aberta', descricaoProblema: 'Luz de check engine acesa, perda de potência',
        kmEntrada: 87500, dataEntrada: agora,
        itens: [],
      },
      // OS aberta - Maria / Uno
      {
        veiculoId: veiculoIds[1], status: 'aberta', descricaoProblema: 'Ar condicionado não resfria',
        kmEntrada: 143200, dataEntrada: agora,
        itens: [],
      },
      // OS cancelada - Roberto
      {
        veiculoId: veiculoIds[2], status: 'cancelada', descricaoProblema: 'Revisão de rotina',
        kmEntrada: 44900, dataEntrada: diasAtras(20),
        itens: [],
        observacoes: 'Cliente cancelou - levou para outra oficina',
      },
    ]

    for (const os of ordensData) {
      const { itens, pagamento, dataEntrada, dataConclusao, observacoes, ...osData } = os as any

      const ordem = await prisma.ordemServico.create({
        data: {
          ...osData,
          oficinaId: oficina.id,
          dataEntrada: dataEntrada ?? new Date(),
          dataConclusao: dataConclusao ?? null,
          observacoes: observacoes ?? null,
        },
      })

      if (itens && itens.length > 0) {
        await prisma.itemOS.createMany({
          data: itens.map((i: any) => ({ ordemId: ordem.id, ...i })),
        })
      }

      if (pagamento) {
        const total = (itens ?? []).reduce((acc: number, i: any) => acc + i.quantidade * i.precoUnitario, 0)
        await prisma.pagamento.create({
          data: {
            ordemId: ordem.id,
            status: pagamento.status,
            valorTotal: total,
            valorPago: pagamento.valorPago ?? 0,
            formaPagamento: pagamento.formaPagamento ?? null,
            dataPagamento: pagamento.dataPagamento ?? null,
          },
        })
      }
    }
    console.log(`✓ 8 ordens de serviço criadas`)
  }

  // ── Caixa ─────────────────────────────────────────────────────────────────────
  const caixaExistente = await prisma.caixa.findFirst({ where: { oficinaId: oficina.id, status: 'aberto' } })
  if (!caixaExistente) {
    const caixa = await prisma.caixa.create({
      data: {
        oficina: { connect: { id: oficina.id } },
        status: 'aberto',
        saldoInicial: 200,
        dataAbertura: new Date(new Date().setHours(8, 0, 0, 0)),
      },
    })

    await prisma.movimentacaoCaixa.createMany({
      data: [
        { caixaId: caixa.id, tipo: 'entrada', descricao: 'Pagamento OS-0001 - João Pereira', valor: 352, formaPagamento: 'pix', dataHora: new Date(new Date().setHours(9, 15, 0)) },
        { caixaId: caixa.id, tipo: 'entrada', descricao: 'Pagamento OS-0002 - Maria Santos', valor: 270, formaPagamento: 'cartao_debito', dataHora: new Date(new Date().setHours(10, 30, 0)) },
        { caixaId: caixa.id, tipo: 'saida', descricao: 'Compra de peças - fornecedor', valor: 180, formaPagamento: 'dinheiro', dataHora: new Date(new Date().setHours(11, 45, 0)) },
        { caixaId: caixa.id, tipo: 'entrada', descricao: 'Serviço avulso - polimento', valor: 150, formaPagamento: 'dinheiro', dataHora: new Date(new Date().setHours(14, 0, 0)) },
      ],
    })
    console.log(`✓ Caixa aberto com 4 movimentações`)
  } else {
    console.log(`→ Caixa já existe, pulando`)
  }

  console.log('\n✅ Seed concluído!\n')
  console.log('Credenciais de acesso:')
  console.log('  Super Admin : superadmin@saas.com    / SuperAdmin@123')
  console.log('  Admin       : admin@oficina.com       / Admin@123')
  console.log('  Atendente   : atendente@oficina.com   / Atendente@123')
  console.log('')

  await prisma.$disconnect()
}

main().catch(e => { console.error(e); prisma.$disconnect(); process.exit(1) })
