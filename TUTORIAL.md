# Tutorial de Uso — Sistema de Gestão de Oficina Mecânica

**MVP completo — 15/15 funcionalidades implementadas**

---

## 1. Iniciando o sistema

Abra **dois terminais**:

**Terminal 1 — Backend:**
```bash
cd sistema-oficina-mecanica/backend
npm install
npm run dev
# Roda em http://localhost:3000
```

**Terminal 2 — Frontend:**
```bash
cd sistema-oficina-mecanica/frontend
npm install
npm run dev
# Abre em http://localhost:5173
```

---

## 2. Populando dados de demonstração

```bash
cd sistema-oficina-mecanica/backend
npx ts-node src/seed.ts
```

Cria:
- Oficina **"Auto Center Silva"** (trial 25 dias)
- 5 clientes + veículos (Gol, Uno, Onix, Corolla, Civic)
- 8 ordens de serviço em status variados (abertas, em andamento, concluídas, entregues, cancelada)
- 8 peças em estoque com quantidades realistas
- Caixa aberto com 4 movimentações do dia
- 3 usuários (super admin, admin, atendente)

> Idempotente — pode rodar várias vezes sem duplicar dados.

---

## 3. Credenciais

| Papel | Email | Senha |
|-------|-------|-------|
| Super Admin | superadmin@saas.com | SuperAdmin@123 |
| Admin | admin@oficina.com | Admin@123 |
| Atendente | atendente@oficina.com | Atendente@123 |

---

## 4. Testando como Admin

Login: `admin@oficina.com` / `Admin@123`

---

### a) Dashboard
1. Login → vai para `/`
2. Verificar **6 cards** com dados reais: Total OS, Abertas, Em Andamento, Concluídas, Receita Total, Receita Pendente
3. Verificar **gráfico de barras** "OS por Status" com cores
4. Verificar **gráfico de linha** "Faturamento — Últimos 6 Meses" ⭐
5. Verificar **tabela de OS recentes** com 10 últimas ordens

---

### b) Orçamento → converter em OS ⭐
1. Menu → **Orçamentos** → **"+ Novo Orçamento"**
2. **Etapa 1:**
   - Cliente: João Pereira
   - Veículo: Gol ABC-1234
   - Válido até: (data futura, ex: 30 dias)
   - Descrição: "Revisão de freios e pastilhas"
3. **Etapa 2** → **"+ Adicionar Item":**
   - Serviço → "Mão de obra revisão" → 1 × R$ 150
   - Peça → "Pastilha de freio" → 1 × R$ 120
4. **Etapa 3** → **"Criar Orçamento"**
5. Tela do orçamento: clicar **"Marcar como Enviado"**
6. Clicar **"Marcar Aprovado"** → banner roxo aparece
7. Clicar **"→ Criar OS"** → confirmar popup
8. ✅ Redireciona para a OS com itens já preenchidos
9. Testar **"Imprimir"** no orçamento → layout formatado com assinatura ⭐
10. Testar **"WhatsApp"** no orçamento → mensagem com itens e valor total

---

### c) Criar OS diretamente com Checklist ⭐
1. Menu → **Ordens** → **"+ Nova OS"**
2. **Etapa 1 — Dados:**
   - Cliente → Veículo → KM entrada → descrição do problema
   - **Checklist de Entrada** (novo):
     - Selecionar nível de combustível (botões: vazio / 1/4 / 1/2 / 3/4 / cheio)
     - Marcar checkboxes: riscos, amassados, vidros danificados, etc.
     - Observações do checklist
3. **Etapa 2** → adicionar itens
4. **Etapa 3** → **"Criar Ordem de Serviço"**
5. Na OS criada → aba **"Detalhes"** → confirmar que **Checklist de Entrada** aparece read-only ⭐

---

### d) Avançar status da OS
1. Abrir OS com status **Aberta** → **"Iniciar Atendimento"** → vira Em Andamento
2. **"Marcar Concluída"** → vira Concluída
3. **"Marcar Entregue"** → vira Entregue
4. Tentar voltar status → sistema bloqueia (transição inválida)
5. Tentar cancelar OS com pagamento pago → sistema bloqueia

---

### e) Imprimir OS ⭐
1. Dentro de qualquer OS → botão **"Imprimir OS"** (topo direito)
2. Diálogo de impressão abre com layout completo:
   - Cabeçalho: nome da oficina
   - Dados do cliente e veículo
   - Tabela de itens com valores
   - Total geral
   - Linha de assinatura do cliente
3. Cancelar impressão (não precisa imprimir de verdade)

---

### f) WhatsApp na OS ⭐
1. Dentro de qualquer OS → botão verde **"WhatsApp"**
2. Nova aba: `https://wa.me/5511...?text=...`
3. Mensagem contém: nome do cliente, número da OS, status atual, nome da oficina

---

### g) Histórico de veículo ⭐
1. Menu → **Veículos**
2. Clicar em qualquer **linha** da tabela (ex: Gol ABC-1234)
3. Página `/veiculos/:id` abre com:
   - Ficha: placa, ano, cor, KM, proprietário (clicável → vai pro cliente)
   - 3 cards: total OS, concluídas, total investido
   - Timeline com todas as OS ordenadas por data
4. Clicar numa OS da timeline → vai pro detalhe
5. Clicar no proprietário → vai pro detalhe do cliente
6. Testar botões Editar/Excluir na lista → **não navegam** (stopPropagation)

---

### h) Registrar pagamento
1. Abrir OS com status Concluída
2. Aba **"Pagamento"**
3. Preencher: valor total, valor pago, forma PIX
4. **"Salvar Pagamento"** → confirmar que status muda

---

### i) Caixa
1. Menu → **Financeiro** → **Caixa**
2. Caixa aparece aberto com 4 movimentações do seed
3. **"+ Movimentação"** → registrar entrada R$ 50 (dinheiro) → confirmar na lista
4. **"Fechar Caixa"** → saldo final calculado automaticamente

---

### j) Convidar atendente
1. Menu → **Configurações**
2. Seção "Equipe" → **"Convidar usuário"**
3. Informar e-mail e papel "atendente" → link gerado

---

## 5. Testando como Atendente

Login: `atendente@oficina.com` / `Atendente@123`

**Testar restrições de acesso:**

| Ação | Resultado esperado |
|------|-------------------|
| Acessar `/financeiro` manualmente | Redireciona para `/` |
| Acessar `/financeiro/caixa` | Redireciona para `/` |
| Acessar `/configuracoes` | Redireciona para `/` |
| Acessar `/admin` | Redireciona para `/` |
| Menu lateral | Não mostra: Financeiro, Caixa, Configurações |

**O que FUNCIONA igual ao admin:**
- Criar orçamento, avançar status, converter em OS
- Criar OS com checklist de entrada
- Avançar status de ordens
- Imprimir OS e orçamento
- WhatsApp na OS e no orçamento
- Ver histórico de veículo
- Ver estoque

---

## 6. Testando como Super Admin

Login: `superadmin@saas.com` / `SuperAdmin@123`

1. Login → redireciona para `/admin`
2. **Oficinas** → localizar "Auto Center Silva" → verificar plano "Trial"
3. **"Ativar Plano"** → selecionar Profissional → Confirmar → badge muda para "Profissional"
4. **"Bloquear"** → fazer logout → login como admin → sistema bloqueia (tela de bloqueio)
5. Voltar como super admin → **"Desbloquear"** → acesso restaurado
6. **Usuários** → verificar lista completa com papéis e oficinas

---

## 7. Roteiro de apresentação ao cliente (~10 min)

Sequência otimizada para impressionar:

1. **Login como Admin** → Dashboard: cards, gráfico de status, **gráfico de faturamento mensal**
2. **Orçamentos** → criar orçamento ao vivo
   - Preencher dados, adicionar itens com valores
   - Avançar: rascunho → enviado → aprovado
   - Mostrar **"Imprimir"** → layout formatado com assinatura
   - Mostrar **"WhatsApp"** → mensagem com itens
   - **"Converter em OS"** → OS criada com itens prontos
3. **OS criada** → mostrar **checklist de entrada** na aba Detalhes
   - Criar nova OS com checklist preenchido (mostrar ao vivo)
   - Avançar status → **"Imprimir OS"**
4. **Veículos** → clicar no Gol → **timeline de manutenção**
   - "Cliente vê o histórico completo do carro"
5. **Estoque** → peças, quantidades, estoque mínimo
6. **Caixa** → movimentações do dia, saldo
7. **Logout → Atendente** → mostrar que Financeiro/Caixa sumiram do menu
8. **Logout → Super Admin** → painel de gestão de tenants → ativar plano

---

## 8. Fluxo de status — Orçamento

```
Novo Orçamento
     ↓
  rascunho ──→ [Marcar Enviado]
     ↓
  enviado ──→ [Aprovar] ou [Recusar] ou [Expirar]
     ↓
  aprovado ──→ [→ Converter em OS]
     ↓
  OS criada automaticamente com todos os itens
```

## 8b. Fluxo de status — OS

```
aberta → em_andamento → concluida → entregue
  ↘                ↘
cancelada         cancelada
```

---

## 9. Planos e preços

| Plano | Usuários | Preço |
|-------|----------|-------|
| Trial | 2 | Grátis — 30 dias |
| Starter | 2 | R$ 79/mês |
| Profissional | 5 | R$ 149/mês |
| Empresarial | Ilimitado | R$ 297/mês |

> Ativação: Super Admin → Oficinas → "Ativar Plano"
> Cobrança via PIX/transferência, ativação manual pelo super admin.

---

## 10. Mapa de URLs

| URL | Quem acessa | O quê |
|-----|------------|-------|
| `/login` | Todos | Login |
| `/cadastro` | Novos usuários | Criar conta + oficina |
| `/` | Admin, Atendente | Dashboard com gráficos ⭐ |
| `/clientes` | Admin, Atendente | Lista de clientes |
| `/clientes/:id` | Admin, Atendente | Detalhe + histórico de OS |
| `/veiculos` | Admin, Atendente | Lista (clicável) |
| `/veiculos/:id` | Admin, Atendente | Histórico de manutenção ⭐ |
| `/ordens` | Admin, Atendente | Lista de ordens |
| `/ordens/nova` | Admin, Atendente | Nova OS com checklist ⭐ |
| `/ordens/:id` | Admin, Atendente | Detalhe + checklist + print + WhatsApp |
| `/orcamentos` | Admin, Atendente | Lista de orçamentos ⭐ |
| `/orcamentos/novo` | Admin, Atendente | Novo orçamento ⭐ |
| `/orcamentos/:id` | Admin, Atendente | Detalhe + imprimir + converter em OS ⭐ |
| `/estoque` | Admin, Atendente | Estoque de peças |
| `/financeiro` | Admin apenas | Relatório financeiro |
| `/financeiro/caixa` | Admin apenas | Controle de caixa |
| `/configuracoes` | Admin apenas | Configurar oficina |
| `/admin` | Super Admin | Painel global |
| `/admin/oficinas` | Super Admin | Tenants + ativar plano |
| `/admin/usuarios` | Super Admin | Todos os usuários |

---

## 11. Solução de problemas

**Backend não sobe:**
```bash
cd backend
cat .env   # verificar DATABASE_URL e SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev
```

**Seed dá erro:**
- Email duplicado → normal, seed ignora usuários existentes
- CPF duplicado → clientes já existem, pula automaticamente
- Erro em ordens → dados já existem, pula automaticamente (idempotente)

**Login não funciona:**
- Backend em `localhost:3000`?
- Frontend usa `http://localhost:3000/api` por padrão (sem `.env` no frontend)

**Orçamento não converte em OS:**
- Status deve ser `aprovado` — avançar: rascunho → enviado → aprovado → botão aparece

**Checklist não aparece na OS:**
- Só aparece se foi preenchido na criação
- OSs antigas (seed) não têm checklist — criar nova OS para testar

**Gráfico de faturamento vazio:**
- Normal se não há pagamentos com `status: 'pago'` e `dataPagamento` preenchido
- Registrar pagamento em uma OS concluída para ver dados

**Veículo não navega ao clicar:**
- Clicar na **linha** (não nos botões Editar/Excluir)

**WhatsApp abre número errado:**
- Cliente precisa de telefone com DDD: `(11) 99999-0001`
