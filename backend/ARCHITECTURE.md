# Backend — Arquitetura e Guia para Desenvolvedores

## Stack

| Tecnologia | Versão | Papel |
|-----------|--------|-------|
| Node.js | 18+ | Runtime |
| Express | 4.x | HTTP framework |
| TypeScript | 5.x | Tipagem estática |
| Prisma | 5.x | ORM + migrações |
| PostgreSQL | 15+ | Banco de dados (Supabase) |
| Zod | 3.x | Validação de entrada |
| Supabase Auth | — | Autenticação JWT |

---

## Estrutura de pastas

```
backend/src/
├── modules/                  ← domínios de negócio (1 pasta por domínio)
│   ├── clientes/
│   ├── veiculos/
│   ├── ordens/
│   ├── pecas/
│   ├── orcamentos/
│   ├── caixa/
│   ├── financeiro/
│   ├── dashboard/            ← (pendente refactor)
│   ├── admin/                ← (pendente refactor)
│   ├── oficinas/             ← (pendente refactor)
│   ├── registro/             ← (pendente refactor)
│   └── convites/             ← (pendente refactor)
│
├── shared/
│   ├── errors/
│   │   ├── AppError.ts       ← classe de erro tipado
│   │   └── errorHandler.ts   ← middleware Express de erro centralizado
│   └── types/
│       └── express.d.ts      ← augment do Request (user, oficinaId)
│
├── middlewares/
│   ├── autenticar.ts         ← valida JWT Supabase, popula req.user
│   ├── requireTenant.ts      ← exige req.oficinaId (bloqueia super_admin sem tenant)
│   └── somenteSupAdmin.ts    ← exige papel super_admin
│
├── lib/
│   ├── prisma.ts             ← instância singleton do PrismaClient
│   └── tenantFilter.ts       ← retorna { oficinaId } a partir do req
│
├── controllers/              ← LEGADO — remover após refactor completo
├── routes/                   ← LEGADO — remover após refactor completo
│
├── index.ts                  ← bootstrap do servidor Express
└── seed.ts                   ← dados de demonstração (dev only)
```

---

## Padrão de módulo (SDD — Spec Driven Development)

Cada domínio segue a mesma estrutura de 6 arquivos:

```
modules/<dominio>/
  <dominio>.types.ts      ← interfaces TypeScript e tipos do domínio
  <dominio>.dto.ts        ← schemas Zod para validação de entrada (request body)
  <dominio>.repository.ts ← acesso ao banco (Prisma) — zero lógica de negócio
  <dominio>.service.ts    ← lógica de negócio — usa repository, lança AppError
  <dominio>.controller.ts ← thin controller: parseia body, chama service, responde
  <dominio>.routes.ts     ← definição de rotas Express com middlewares
```

### Regras de camada

| Camada | Pode importar | Não pode importar |
|--------|--------------|-------------------|
| `routes` | `controller`, `middlewares` | `service`, `repository` |
| `controller` | `service`, `dto`, `tenantFilter` | `repository`, `prisma` |
| `service` | `repository`, `AppError`, `types` | `prisma` diretamente |
| `repository` | `prisma`, `types` | `AppError`, `service` |

> **Cross-module**: `service` de um módulo NUNCA importa `service` de outro.
> Pode importar `repository` de outro módulo quando necessário (ex: `orcamentos.service` importa `veiculos.repository` para validar o veículo).

---

## Fluxo de uma requisição

```
HTTP Request
    │
    ▼
Express Router (routes.ts)
    │ autenticar  → valida JWT, popula req.user
    │ requireTenant → popula req.oficinaId
    ▼
Controller (controller.ts)
    │ DTO.safeParse(req.body) → 400 se inválido
    │ tenantFilter(req) → { oficinaId }
    ▼
Service (service.ts)
    │ lógica de negócio
    │ lança AppError se regra violada
    ▼
Repository (repository.ts)
    │ query Prisma
    ▼
PostgreSQL
    │
    ▼ (erro não tratado sobe)
errorHandler (shared/errors/errorHandler.ts)
    │ AppError → status correto + mensagem
    │ ZodError → 400 + details
    │ Error genérico → 500
    ▼
HTTP Response
```

---

## Multi-tenancy

Toda query ao banco **deve** receber o tenant filter para isolamento de dados:

```typescript
// lib/tenantFilter.ts — retorna { oficinaId: string }
const tenant = tenantFilter(req)

// Usar em toda query
prisma.cliente.findMany({ where: { ...tenant } })
prisma.ordemServico.findFirst({ where: { id, ...tenant } })
```

- `req.user` — populado pelo middleware `autenticar` com `{ id, papel, oficinaId }`
- `req.oficinaId` — atalho para `req.user.oficinaId`
- Super admins não têm `oficinaId` — bloqueados pelo middleware `requireTenant` nas rotas de tenant

---

## Tratamento de erros

### AppError — erros de negócio

```typescript
import { AppError } from '../../shared/errors/AppError'

// No service:
throw new AppError('OS não encontrada', 404)
throw new AppError('Estoque insuficiente', 400, 'ESTOQUE_INSUFICIENTE')
```

### No controller — sempre usar try/catch + next(e)

```typescript
async listar(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await ordensService.listar(...))
  } catch (e) { next(e) }  // errorHandler intercepta
}
```

**Nunca** retornar `res.status(500)` diretamente no controller.

---

## Validação (DTOs)

Usar Zod em `<dominio>.dto.ts`. No controller, sempre via `safeParse`:

```typescript
const parse = criarOrdemDTO.safeParse(req.body)
if (!parse.success) return res.status(400).json({ error: parse.error.flatten() })
// parse.data é TypeScript-safe aqui
```

---

## Criando um novo módulo

1. Criar pasta `src/modules/<novo>/`
2. Criar os 6 arquivos seguindo o padrão acima
3. Registrar em `src/index.ts`:
   ```typescript
   import novoRouter from './modules/<novo>/<novo>.routes'
   app.use('/api/<novo>', novoRouter)
   ```
4. **Não criar** nada em `src/controllers/` ou `src/routes/` — esses são legados

---

## Módulos — status de refactor

| Módulo | Refatorado | Rota |
|--------|-----------|------|
| clientes | ✅ | `/api/clientes` |
| veiculos | ✅ | `/api/veiculos` |
| ordens | ✅ | `/api/ordens` |
| pecas | ✅ | `/api/pecas` |
| orcamentos | ✅ | `/api/orcamentos` |
| caixa | ✅ | `/api/caixa` |
| financeiro | ✅ | `/api/financeiro` |
| dashboard | ✅ | `/api/dashboard` |
| admin | ✅ | `/api/admin` |
| oficinas | ✅ | `/api/oficinas` |
| registro | ✅ | `/api/registro` |
| convites | ✅ | `/api/convites` |
| auth | — sem refactor | `/api/auth` — integração direta Supabase |

> `src/controllers/` e `src/routes/` são **legados** — não usar para novos desenvolvimentos. Podem ser removidos após validação em produção.

---

## Rotas por módulo

### Ordens de Serviço
```
GET    /api/ordens               listar (filtros: ?status= ?clienteId= ?veiculoId=)
POST   /api/ordens               criar (com itens e checklist)
GET    /api/ordens/:id           detalhe
PATCH  /api/ordens/:id           atualizar dados
PATCH  /api/ordens/:id/status    avançar status
POST   /api/ordens/:id/itens     adicionar item
DELETE /api/ordens/:id/itens/:itemId  remover item
```

### Orçamentos
```
GET    /api/orcamentos           listar (filtros: ?status= ?veiculoId=)
POST   /api/orcamentos           criar
GET    /api/orcamentos/:id       detalhe
PATCH  /api/orcamentos/:id       atualizar (só rascunho/enviado)
PATCH  /api/orcamentos/:id/status  avançar status
POST   /api/orcamentos/:id/converter  converter em OS (exige status=aprovado)
DELETE /api/orcamentos/:id       excluir (não permite status=convertido)
```

### Caixa
```
GET    /api/caixa/atual          caixa aberto com movimentações e saldos
POST   /api/caixa/abrir          abrir caixa (erro se já existe aberto)
POST   /api/caixa/fechar         fechar caixa (calcula saldo final automaticamente)
POST   /api/caixa/movimentacoes  registrar entrada/saída
GET    /api/caixa/extrato        movimentações com filtro de data
GET    /api/caixa/historico      caixas fechados com totais
```

### Financeiro
```
GET    /api/financeiro/resumo         totais (filtros: ?inicio= ?fim=)
GET    /api/financeiro/pagamentos     lista todos os pagamentos
POST   /api/financeiro/pagamentos     criar pagamento (calcula status automaticamente)
PATCH  /api/financeiro/pagamentos/:id atualizar pagamento
```

---

## Fluxos de status

### Ordem de Serviço
```
aberta → em_andamento → concluida → entregue
aberta → cancelada
em_andamento → cancelada
```

### Orçamento
```
rascunho → enviado → aprovado → convertido (→ cria OS)
rascunho → recusado
enviado  → recusado | expirado
```

### Pagamento (calculado automaticamente)
```
valorPago = 0           → pendente
0 < valorPago < total   → parcial
valorPago >= total      → pago (dataPagamento = now())
```

---

## Seed de demonstração

```bash
npx ts-node src/seed.ts
```

Cria dados idempotentes para dev/demo. Não rodar em produção.

Credenciais criadas:
- `superadmin@saas.com` / `SuperAdmin@123` — papel: super_admin
- `admin@oficina.com` / `Admin@123` — papel: admin
- `atendente@oficina.com` / `Atendente@123` — papel: atendente

---

## Variáveis de ambiente (.env)

```env
DATABASE_URL=          # connection string Prisma (pooler Supabase)
DIRECT_URL=            # direct URL para migrations
SUPABASE_URL=          # URL do projeto Supabase
SUPABASE_SERVICE_ROLE_KEY=  # chave service role (não expor no frontend)
PORT=3000
```
