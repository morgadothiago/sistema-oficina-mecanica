# Tasks 001 — Refactor Modular + RBAC

## Status geral: Em andamento — aguardando commit

---

## US-01: Correções de consistência pós-refatoração (backend)

### T-01.1 — Fix: clientes.repository listar com _count
- **Arquivo:** `backend/src/modules/clientes/clientes.repository.ts`
- **Mudança:** `include: { veiculos: true }` → `include: { _count: { select: { veiculos: true } } }`
- **Motivo:** Evita SELECT de todos os veículos para apenas exibir contagem
- **Status:** [x] Implementado — aguarda commit

### T-01.2 — Fix: financeiro.service.ts usa campo correto em atualizarPagamento
- **Arquivo:** `backend/src/modules/financeiro/financeiro.service.ts`
- **Mudança:** Remove referência a `atual.ordem.valorTotal` (inexistente no schema); usa `atual.valorTotal` (campo de `Pagamento`)
- **Status:** [x] Implementado — aguarda commit

### T-01.3 — Fix: financeiro.repository.ts findPagamento com tenant check
- **Arquivo:** `backend/src/modules/financeiro/financeiro.repository.ts`
- **Mudança:** Include `ordem.oficinaId` para permitir validação de tenant no service
- **Status:** [x] Implementado — aguarda commit

### T-01.4 — Fix: ordens.repository.ts inclui dados da peca nos itens
- **Arquivo:** `backend/src/modules/ordens/ordens.repository.ts`
- **Mudança:** `findById` inclui `peca: true` nos itens para retornar dados completos da peça
- **Status:** [x] Implementado — aguarda commit

### T-01.5 — Fix: orcamentos.service.ts type assertion em converterEmOS
- **Arquivo:** `backend/src/modules/orcamentos/orcamentos.service.ts`
- **Mudança:** Type cast `tipo as 'peca' | 'servico'` ao converter itens de orçamento em OS
- **Status:** [x] Implementado — aguarda commit

### T-01.6 — Fix: admin.service.ts tipagem
- **Arquivo:** `backend/src/modules/admin/admin.service.ts`
- **Mudança:** Ajustes menores de tipagem pós-refatoração
- **Status:** [x] Implementado — aguarda commit

---

## US-02: Correções de consistência pós-refatoração (frontend)

### T-02.1 — Fix: Clientes.tsx interface _count.veiculos
- **Arquivo:** `frontend/src/pages/Clientes.tsx`
- **Mudança:** Interface `Cliente` usa `_count: { veiculos: number }` em vez de `veiculos: Veiculo[]`; rendering usa `c._count.veiculos`
- **Status:** [x] Implementado — aguarda commit

---

## US-03: Controle de acesso por papel (RBAC)

### T-03.1 — Backend: autenticar.ts busca papel
- **Arquivo:** `backend/src/middlewares/autenticar.ts`
- **Implementação:** Após `jwtVerify`, busca `prisma.perfil.findUnique` com select de `papel` e `oficinaId`; popula `req.papel` e `req.oficinaId`
- **Status:** [x] Implementado e funcional

### T-03.2 — Backend: middleware somenteAdmin
- **Arquivo:** `backend/src/middlewares/somenteAdmin.ts`
- **Implementação:** Retorna 403 se `req.papel !== 'admin'`
- **Status:** [x] Implementado e funcional

### T-03.3 — Backend: rotas financeiro protegidas
- **Arquivo:** `backend/src/routes/financeiro.ts`
- **Implementação:** `router.use(somenteAdmin)` aplicado antes de todos os handlers
- **Status:** [x] Implementado e funcional

### T-03.4 — Frontend: App.tsx guards de rota
- **Arquivo:** `frontend/src/App.tsx`
- **Implementação:** Rotas `/financeiro`, `/financeiro/caixa`, `/configuracoes` verificam `papel === 'admin'`; atendente é redirecionado para `/`
- **Status:** [x] Implementado e funcional

### T-03.5 — Frontend: Sidebar.tsx menus por papel
- **Arquivo:** `frontend/src/components/layout/Sidebar.tsx`
- **Implementação:** `itensAdmin` e `itensAtendente` separados; `itens = papel === 'admin' ? itensAdmin : itensAtendente`
- **Status:** [x] Implementado e funcional

### T-03.6 — Frontend: BottomNav.tsx nav mobile por papel
- **Arquivo:** `frontend/src/components/layout/BottomNav.tsx`
- **Implementação:** Mesma lógica da Sidebar para dispositivos móveis
- **Status:** [x] Implementado e funcional

---

## US-04: Commit e PR

### T-04.1 — Verificar compilação TypeScript
- `cd backend && npx tsc --noEmit`
- `cd frontend && npx tsc --noEmit`
- **Status:** [ ] Pendente

### T-04.2 — Commitar specs + fixes
- Adicionar `specs/001-refactor-e-rbac/` ao commit
- Commitar os 7 arquivos modificados
- **Status:** [ ] Pendente

### T-04.3 — Criar PR: refactor → main
- **Status:** [ ] Pendente
