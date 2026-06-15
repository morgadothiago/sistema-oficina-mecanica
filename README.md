# Oficina Pro — Sistema de Gestão de Oficina Mecânica

Sistema web MVP fullstack para gestão de oficina mecânica. Inclui ordens de serviço, clientes, veículos, estoque de peças e financeiro.

---

## Stack

**Backend**
- Node.js + TypeScript
- Express.js (API REST)
- Prisma ORM + Supabase (PostgreSQL)
- Supabase Auth (JWT via JWKS)
- Zod (validação)
- jose (verificação JWT com chave pública ECC)

**Frontend**
- React + TypeScript + Vite
- Tailwind CSS v3
- TanStack Query (estado assíncrono)
- React Hook Form + Zod (formulários)
- Axios (HTTP)
- Recharts (gráficos)
- Sonner (toasts)
- React Router v6

**Infraestrutura**
- Supabase (PostgreSQL hospedado + Auth)
- Sem Docker — banco roda no Supabase cloud

---

## Estrutura do Projeto

```
sistema-oficina-mecanica/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── dashboardController.ts   # Resumo, cards e OS recentes
│   │   │   ├── clientesController.ts    # CRUD clientes
│   │   │   ├── veiculosController.ts    # CRUD veículos
│   │   │   ├── ordensController.ts      # CRUD OS + itens + status
│   │   │   ├── pecasController.ts       # CRUD estoque
│   │   │   └── financeiroController.ts  # Pagamentos + resumo
│   │   ├── routes/
│   │   │   ├── dashboard.ts
│   │   │   ├── clientes.ts
│   │   │   ├── veiculos.ts
│   │   │   ├── ordens.ts
│   │   │   ├── pecas.ts
│   │   │   └── financeiro.ts
│   │   ├── middlewares/
│   │   │   └── autenticar.ts            # JWT via JWKS (Supabase ECC P-256)
│   │   ├── lib/
│   │   │   └── prisma.ts                # Singleton PrismaClient
│   │   ├── seed.ts                      # Cria usuários de teste
│   │   └── index.ts                     # Entry point Express
│   ├── prisma/
│   │   └── schema.prisma                # Schema completo do banco
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Login.tsx                # Autenticação com Supabase Auth
    │   │   ├── Dashboard.tsx            # Cards + gráfico + OS recentes
    │   │   ├── Clientes.tsx             # Lista + CRUD modal
    │   │   ├── ClienteDetalhe.tsx       # Tabs: dados, veículos, histórico OS
    │   │   ├── Veiculos.tsx             # Lista + CRUD modal + criar cliente inline
    │   │   ├── Ordens.tsx               # Lista com filtro por status
    │   │   ├── OrdemNova.tsx            # Formulário multi-campo
    │   │   ├── OrdemDetalhe.tsx         # Tabs: detalhes, itens, pagamento
    │   │   ├── Estoque.tsx              # Lista + alerta estoque baixo + CRUD
    │   │   └── Financeiro.tsx           # Resumo financeiro + tabela pagamentos
    │   ├── components/
    │   │   ├── layout/
    │   │   │   ├── AppShell.tsx         # Layout responsivo (sidebar + outlet)
    │   │   │   ├── Sidebar.tsx          # Navegação desktop (dark)
    │   │   │   └── BottomNav.tsx        # Navegação mobile (bottom bar)
    │   │   └── features/
    │   │       ├── StatCard.tsx         # Card de métrica
    │   │       ├── StatusBadge.tsx      # Badge colorido por status
    │   │       ├── DataTable.tsx        # Tabela genérica com loading/empty
    │   │       ├── ConfirmDialog.tsx    # Dialog de confirmação
    │   │       ├── PageHeader.tsx       # Cabeçalho de página com breadcrumb
    │   │       └── SearchInput.tsx      # Input de busca com debounce 300ms
    │   ├── contexts/
    │   │   └── AuthContext.tsx          # Sessão Supabase + listener de mudanças
    │   ├── hooks/
    │   │   └── useAuth.ts
    │   ├── services/
    │   │   └── api.ts                   # Axios + interceptor token + redirect 401
    │   ├── lib/
    │   │   ├── utils.ts                 # cn() helper
    │   │   └── supabase.ts              # Cliente Supabase
    │   ├── styles/
    │   │   └── globals.css              # Variáveis CSS do tema
    │   ├── App.tsx                      # Rotas + RotaProtegida
    │   └── main.tsx                     # Entry point React
    ├── .env.example
    ├── tailwind.config.js
    └── vite.config.ts
```

---

## Configuração

### Pré-requisitos

- Node.js 18+
- Conta no [Supabase](https://supabase.com) com projeto criado

### 1. Clonar e instalar

```bash
git clone https://github.com/morgadothiago/sistema-oficina-mecanica.git
cd sistema-oficina-mecanica

# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Variáveis de ambiente

**`backend/.env`** (copie de `.env.example`):
```env
DATABASE_URL="postgresql://postgres.[ref]:[senha]@aws-[regiao].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:[senha]@db.[ref].supabase.co:5432/postgres"
SUPABASE_SERVICE_ROLE_KEY="eyJ..."   # Settings → API Keys → service_role
PORT=3000
```

**`frontend/.env`** (copie de `.env.example`):
```env
VITE_SUPABASE_URL="https://[ref].supabase.co"
VITE_SUPABASE_ANON_KEY="eyJ..."     # Settings → API Keys → anon public (legacy)
VITE_API_URL=http://localhost:3000/api
```

> **Nota sobre senhas com caracteres especiais:** encode a senha na URL (`#` → `%23`, `$` → `%24`).

### 3. Criar tabelas no banco

```bash
cd backend
npm run db:generate
npm run db:migrate
```

### 4. Criar usuários de teste

```bash
npm run db:seed   # ou: npx tsx src/seed.ts
```

Cria:
- `admin@oficina.com` / `Admin@123`
- `atendente@oficina.com` / `Atendente@123`

### 5. Rodar o projeto

```bash
# Terminal 1 — Backend (porta 3000)
cd backend && npm run dev

# Terminal 2 — Frontend (porta 5173)
cd frontend && npm run dev
```

Acesse: `http://localhost:5173`

---

## API — Endpoints

Todas as rotas (exceto `/health`) exigem header `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/health` | Healthcheck |
| GET | `/api/dashboard` | Cards + gráfico + OS recentes |
| GET/POST | `/api/clientes` | Listar / criar cliente |
| GET/PUT/DELETE | `/api/clientes/:id` | Detalhe / editar / excluir |
| GET/POST | `/api/veiculos` | Listar / criar veículo |
| GET/PUT/DELETE | `/api/veiculos/:id` | Detalhe / editar / excluir |
| GET/POST | `/api/ordens` | Listar / criar OS |
| GET/PUT | `/api/ordens/:id` | Detalhe / editar OS |
| PATCH | `/api/ordens/:id/status` | Atualizar status |
| POST | `/api/ordens/:id/itens` | Adicionar item (serviço/peça) |
| DELETE | `/api/ordens/:id/itens/:itemId` | Remover item |
| GET/POST | `/api/pecas` | Listar / criar peça |
| GET | `/api/pecas/estoque-baixo` | Peças abaixo do mínimo |
| GET/PUT/DELETE | `/api/pecas/:id` | Detalhe / editar / excluir |
| PATCH | `/api/pecas/:id/estoque` | Ajustar estoque (entrada/saída) |
| GET | `/api/financeiro/resumo` | Totais financeiros |
| GET/POST | `/api/financeiro/pagamentos` | Listar / criar pagamento |
| PUT | `/api/financeiro/pagamentos/:id` | Editar pagamento |

---

## Regras de Negócio

- **Baixa automática de estoque:** ao adicionar peça à OS, desconta do estoque; ao remover, devolve. Tudo em `prisma.$transaction`.
- **Valor da OS:** calculado sempre em tempo real (`SUM(quantidade × precoUnitario)`), nunca salvo no banco.
- **Fluxo de status:** `aberta → em_andamento → concluida → entregue`. Cancelamento proibido se pagamento `pago`.
- **Proteção de exclusão:** cliente com OS ativa retorna HTTP 409.
- **Número da OS:** exibido como `OS-0001` (zero-pad 4 dígitos).

---

## Autenticação

O projeto usa **Supabase Auth com chaves ECC (P-256)**. O backend valida JWTs via JWKS público:

```
https://[ref].supabase.co/auth/v1/.well-known/jwks.json
```

Não é necessário armazenar o JWT secret — a verificação usa a chave pública.

---

## Scripts

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Inicia em modo desenvolvimento (tsx watch) |
| `npm run build` | Compila TypeScript |
| `npm run db:migrate` | Cria/aplica migrations Prisma |
| `npm run db:generate` | Gera Prisma Client |
| `npm run db:studio` | Abre Prisma Studio (GUI do banco) |
