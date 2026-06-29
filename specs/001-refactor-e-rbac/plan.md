# Plan 001 — Refactor Modular + RBAC

## Arquitetura atual (pós-refatoração)

```
backend/src/
  controllers/          ← thin layer, chama service
  modules/
    admin/              admin.controller + service + repository + types
    caixa/
    clientes/           clientes.controller + service + repository + types
    financeiro/         financeiro.controller + service + repository + types
    orcamentos/
    ordens/
    pecas/
    veiculos/
  middlewares/
    autenticar.ts       JWT verify + busca perfil + popula req.papel
    requireTenant.ts    garante req.oficinaId presente
    somenteAdmin.ts     bloqueia se req.papel !== 'admin'
    somenteSupAdmin.ts  bloqueia se req.papel !== 'super_admin'
  routes/
    financeiro.ts       usa autenticar + requireTenant + somenteAdmin
  shared/errors/        AppError

frontend/src/
  App.tsx               roteamento com guards por papel
  components/layout/
    Sidebar.tsx         menu separado por papel
    BottomNav.tsx       nav mobile separada por papel
  hooks/useAuth.ts      expõe { papel, sessao, carregando, semOficina }
```

## Modelo de dados relevante (Prisma)

```prisma
model Perfil {
  id        String   @id           // = auth.users.id do Supabase
  papel     String   @default("atendente")   // "admin" | "atendente" | "super_admin"
  oficinaId String?
  ...
}

model Pagamento {
  valorTotal  Float    // campo que deve ser usado em financeiro.service
  valorPago   Float
  ...
  ordem       OrdemServico  // OrdemServico NÃO tem campo valorTotal
}
```

## Fluxo RBAC backend

```
Request → autenticar → jwtVerify → busca Perfil → req.papel = perfil.papel
       → requireTenant → garante req.oficinaId
       → somenteAdmin → if papel !== 'admin' → 403
       → controller
```

## Fluxo RBAC frontend

```
Login → useAuth popula { papel }
     → Sidebar/BottomNav filtra itens por papel
     → App.tsx: Route /financeiro → papel === 'admin' ? <Financeiro> : <Navigate to="/" />
```

## Estado de implementação

| Componente | Status |
|------------|--------|
| `autenticar.ts` — busca papel | Implementado |
| `somenteAdmin.ts` | Implementado |
| `financeiro.ts` routes — usa somenteAdmin | Implementado |
| `App.tsx` — guards RBAC | Implementado |
| `Sidebar.tsx` — menus por papel | Implementado |
| `BottomNav.tsx` — nav por papel | Implementado |
| `clientes.repository.ts` — _count fix | Implementado (não commitado) |
| `financeiro.service.ts` — valorTotal fix | Implementado (não commitado) |
| `ordens.repository.ts` — peca include | Implementado (não commitado) |
| `Clientes.tsx` — interface _count | Implementado (não commitado) |

## Ação necessária

Todos os fixes estão nos arquivos de trabalho mas não commitados. A ação é:
1. Verificar TypeScript compila sem erros
2. Commitar as mudanças na branch `refactor`
3. Criar PR para `main`
