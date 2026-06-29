# Frontend — Arquitetura e Guia para Desenvolvedores

## Stack

| Tecnologia | Versão | Papel |
|-----------|--------|-------|
| React | 18 | UI |
| TypeScript | 5.x | Tipagem estática |
| Vite | 5.x | Build / dev server |
| Tailwind CSS | 3.x | Estilização |
| TanStack Query | 5.x | Server state (fetch + cache) |
| React Hook Form | 7.x | Formulários |
| Zod | 3.x | Validação de schema |
| Axios | 1.x | HTTP client |
| React Router | 6.x | Roteamento |
| Supabase | 2.x | Auth (JWT) |
| Recharts | 3.x | Gráficos |
| Sonner | — | Toast notifications |

---

## Estrutura de pastas

```
frontend/src/
├── components/
│   ├── ui/                   ← átomos reutilizáveis (sem lógica de domínio)
│   │   ├── Button.tsx
│   │   ├── Badge.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Spinner.tsx
│   │   └── index.ts          ← barrel export
│   ├── features/             ← componentes shared entre domínios
│   │   ├── ChecklistEntrada.tsx
│   │   ├── ConfirmDialog.tsx
│   │   ├── DataTable.tsx
│   │   ├── PageHeader.tsx
│   │   ├── SearchInput.tsx
│   │   ├── StatCard.tsx
│   │   └── StatusBadge.tsx
│   └── layout/               ← shell, navegação
│       ├── AppShell.tsx
│       ├── AdminShell.tsx
│       ├── Sidebar.tsx
│       └── BottomNav.tsx
│
├── features/                 ← domínios de negócio
│   ├── ordens/
│   │   ├── types.ts          ← interfaces TypeScript do domínio
│   │   ├── api.ts            ← chamadas HTTP (usa services/api.ts)
│   │   └── hooks/
│   │       └── useOrdens.ts  ← hooks TanStack Query
│   ├── clientes/
│   ├── veiculos/
│   ├── pecas/
│   ├── orcamentos/
│   ├── caixa/
│   ├── financeiro/
│   ├── dashboard/
│   └── admin/
│
├── pages/                    ← thin pages, só composição
│   ├── Dashboard.tsx         ← usa useDashboard()
│   ├── Ordens.tsx            ← usa useOrdens()
│   ├── OrdemDetalhe.tsx      ← usa useOrdem(id)
│   └── ...
│
├── contexts/
│   ├── AuthContext.tsx       ← estado de auth global
│   └── BrandingContext.tsx   ← cores e logo da oficina
│
├── hooks/
│   └── useAuth.ts            ← wrapper do AuthContext
│
├── services/
│   └── api.ts                ← instância Axios + interceptors
│
└── lib/
    ├── supabase.ts           ← cliente Supabase
    └── utils.ts              ← cn() e outros helpers
```

---

## Padrão de feature

Cada domínio em `features/<dominio>/` segue:

```
types.ts    → interfaces TypeScript (sem imports React)
api.ts      → funções que chamam o backend (retornam Promises)
hooks/      → hooks TanStack Query que usam api.ts
```

### Regras de camada

| Camada | Pode importar | Não pode importar |
|--------|--------------|-------------------|
| `pages/` | `features/*/hooks`, `components/` | `api.ts` diretamente, `axios` |
| `hooks/` | `api.ts`, `types.ts`, `services/api.ts` | componentes React |
| `api.ts` | `services/api.ts`, `types.ts` | hooks, componentes |
| `types.ts` | nada do projeto | qualquer coisa |
| `components/ui/` | `lib/utils.ts` | features, services |

> **Regra principal:** Pages NÃO fazem `useQuery` diretamente. Usam hooks dos features.

---

## Exemplo de uso (página → hook → api)

```tsx
// ❌ Errado — query direta na página
function Ordens() {
  const { data } = useQuery({ queryKey: ['ordens'], queryFn: () => api.get('/ordens') })
}

// ✅ Correto — hook do domínio
import { useOrdens } from '../features/ordens/hooks/useOrdens'

function Ordens() {
  const { data: ordens, isLoading } = useOrdens({ status: 'aberta' })
}
```

---

## Componentes UI (átomos)

Importar sempre do barrel:

```tsx
import { Button, Badge, Input, Select, Spinner } from '../components/ui'
```

### Button
```tsx
<Button variant="primary" size="md" loading={isPending}>Salvar</Button>
<Button variant="danger" onClick={excluir}>Excluir</Button>
<Button variant="outline">Cancelar</Button>
```

### Badge
```tsx
<Badge variant="green">Pago</Badge>
<Badge variant="yellow">Pendente</Badge>
<Badge variant="red">Cancelada</Badge>
```

### Input / Select
```tsx
<Input label="Nome" error={errors.nome?.message} {...register('nome')} />
<Select label="Status" options={[{ value: 'aberta', label: 'Aberta' }]} {...register('status')} />
```

---

## Server state com TanStack Query

### Query (leitura)
```tsx
const { data, isLoading, error } = useOrdem(id)
```

### Mutation (escrita)
```tsx
const { mutate, isPending } = useCriarOrdem()
// ...
mutate(formData, { onSuccess: (os) => navigate(`/ordens/${os.id}`) })
```

### Invalidação de cache
Toda mutation invalida as queries relacionadas automaticamente (feito nos hooks). Não chamar `invalidateQueries` nas páginas.

---

## Fluxo de autenticação

```
Login (Supabase) → JWT → AuthContext → api.ts interceptor → Bearer token
```

- `useAuth()` retorna `{ user, session, loading, signOut }`
- `useBranding()` retorna `{ nome, corPrimaria, corSecundaria, logoUrl }`
- Redirecionamento 401 → `/login` feito no interceptor do `api.ts`
- Redirecionamento 402 → `/trial-expirado` feito no interceptor do `api.ts`

---

## Criando uma nova feature

1. Criar `src/features/<novo>/types.ts` — interfaces
2. Criar `src/features/<novo>/api.ts` — funções HTTP
3. Criar `src/features/<novo>/hooks/use<Novo>.ts` — hooks Query/Mutation
4. Na página: importar hooks, não a api diretamente
5. Se precisar de componentes específicos do domínio: `src/features/<novo>/components/`

---

## Features — status

| Feature | types | api | hooks |
|---------|-------|-----|-------|
| ordens | ✅ | ✅ | ✅ |
| clientes | ✅ | ✅ | ✅ |
| veiculos | ✅ | ✅ | ✅ |
| pecas | ✅ | ✅ | ✅ |
| orcamentos | ✅ | ✅ | ✅ |
| caixa | ✅ | ✅ | ✅ |
| dashboard | ✅ | ✅ | ✅ |
| admin | — | ✅ | ✅ |
| financeiro | — | inline | — |

> Pages ainda usam `useQuery` inline (migração incremental). Ao tocar uma page, migrar para o hook do feature.

---

## Convenções de nomenclatura

| O quê | Padrão | Exemplo |
|-------|--------|---------|
| Hook de query | `use<Entidade>` | `useOrdens`, `useOrdem` |
| Hook de mutation criar | `useCriar<Entidade>` | `useCriarOrdem` |
| Hook de mutation atualizar | `useAtualizar<Entidade>` | `useAtualizarStatusOrdem` |
| Hook de mutation excluir | `useExcluir<Entidade>` | `useExcluirCliente` |
| Query key constant | `<ENTIDADE>_KEY` | `ORDENS_KEY = 'ordens'` |
| Arquivo de api | `api.ts` | `features/ordens/api.ts` |
| Objeto api | `<entidade>Api` | `ordensApi`, `clientesApi` |

---

## Tratamento de erros

- `extrairErro(e)` em `services/api.ts` — extrai mensagem legível do erro Axios
- Mutations usam `onError: (e) => toast.error(extrairErro(e))`
- Nunca usar `alert()` ou `console.error` em produção
- Erros de validação de formulário: React Hook Form + Zod via `zodResolver`
