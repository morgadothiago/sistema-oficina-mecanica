import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { errorHandler } from './shared/errors/errorHandler'

// Módulos refatorados
import authRouter from './routes/auth'  // auth usa Supabase diretamente, sem refactor necessário
import dashboardRouter from './modules/dashboard/dashboard.routes'
import clientesRouter from './modules/clientes/clientes.routes'
import veiculosRouter from './modules/veiculos/veiculos.routes'
import ordensRouter from './modules/ordens/ordens.routes'
import pecasRouter from './modules/pecas/pecas.routes'
import orcamentosRouter from './modules/orcamentos/orcamentos.routes'
import caixaRouter from './modules/caixa/caixa.routes'
import financeiroRouter from './modules/financeiro/financeiro.routes'
import adminRouter from './modules/admin/admin.routes'
import oficinasRouter from './modules/oficinas/oficinas.routes'
import registroRouter from './modules/registro/registro.routes'
import convitesRouter from './modules/convites/convites.routes'

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

app.get('/health', (_, res) => res.json({ ok: true }))

app.use('/api/auth',       authRouter)
app.use('/api/dashboard',  dashboardRouter)
app.use('/api/clientes',   clientesRouter)
app.use('/api/veiculos',   veiculosRouter)
app.use('/api/ordens',     ordensRouter)
app.use('/api/pecas',      pecasRouter)
app.use('/api/orcamentos', orcamentosRouter)
app.use('/api/caixa',      caixaRouter)
app.use('/api/financeiro', financeiroRouter)
app.use('/api/admin',      adminRouter)
app.use('/api/oficinas',   oficinasRouter)
app.use('/api/registro',   registroRouter)
app.use('/api/convites',   convitesRouter)

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Backend rodando na porta ${PORT}`)
})
