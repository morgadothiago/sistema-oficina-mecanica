# Spec 001 — Refactor Modular + Controle de Acesso por Papel

## Contexto

O sistema de gestão de oficina mecânica passou por uma refatoração arquitetural para o padrão modular (Controller → Service → Repository por módulo). Após a refatoração, sete arquivos ficaram com correções pendentes de commit, e a feature de controle de acesso por papel (RBAC) estava especificada mas não verificada.

## Problema

### 1. Correções pós-refatoração (backend)

| Arquivo | Problema | Fix |
|---------|----------|-----|
| `clientes.repository.ts` | `include: { veiculos: true }` carregava todos os dados dos veículos para mostrar apenas a contagem | Mudou para `_count: { select: { veiculos: true } }` |
| `financeiro.service.ts` | `atualizarPagamento` referenciava `atual.ordem.valorTotal`, campo inexistente no schema Prisma (`OrdemServico` não tem `valorTotal`) | Removido — usa `atual.valorTotal` (campo do `Pagamento`) |
| `financeiro.repository.ts` | Consulta `findPagamento` incompleta | Corrigida para incluir `ordem.oficinaId` para validação de tenant |
| `ordens.repository.ts` | `findById` não incluía `peca` nos `itens` | Adicionado `peca: true` para retornar dados da peça nos itens da OS |
| `orcamentos.service.ts` | `converterEmOS` sem type assertion no campo `tipo` | Adicionado `as 'peca' | 'servico'` para compatibilidade TypeScript |
| `admin.service.ts` | Ajustes menores na tipagem do módulo admin | Refatorado para usar tipos explícitos |

### 2. Correções pós-refatoração (frontend)

| Arquivo | Problema | Fix |
|---------|----------|-----|
| `frontend/src/pages/Clientes.tsx` | Interface `Cliente` usava `veiculos: Veiculo[]` mas repository retorna `_count.veiculos` | Interface atualizada para `_count: { veiculos: number }`, rendering usa `c._count.veiculos` |

### 3. Controle de acesso por papel (RBAC)

**Regras de negócio:**
- `admin`: acesso completo, incluindo módulo financeiro e configurações
- `atendente`: acesso operacional (clientes, veículos, ordens, estoque, orçamentos) — sem acesso a financeiro

**Backend:**
- Middleware `autenticar.ts` busca `Perfil.papel` do usuário após `jwtVerify` e anexa ao `req.papel`
- Middleware `somenteAdmin` bloqueia com 403 se `req.papel !== 'admin'`
- Rotas `/financeiro` aplicam `somenteAdmin`

**Frontend:**
- `App.tsx`: rotas `/financeiro`, `/financeiro/caixa` e `/configuracoes` redirecionam para `/` se `papel !== 'admin'`
- `Sidebar.tsx`: listas separadas `itensAdmin` e `itensAtendente` — atendente não vê Financeiro, Caixa, Configurações
- `BottomNav.tsx`: mesma lógica na nav mobile

## Critérios de aceite

- [ ] TypeScript compila sem erros no backend (`tsc --noEmit`)
- [ ] TypeScript compila sem erros no frontend (`tsc --noEmit`)
- [ ] Atendente loga e não vê "Financeiro" no menu (sidebar + bottom nav)
- [ ] Atendente que acessa `/financeiro` via URL direta é redirecionado para `/`
- [ ] Backend retorna 403 para atendente que acessa `GET /financeiro/resumo`
- [ ] Admin acessa financeiro normalmente
- [ ] Lista de clientes exibe contagem de veículos correta
- [ ] Detalhe de OS exibe dados da peça nos itens
