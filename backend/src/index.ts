import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import dashboardRouter from './routes/dashboard'
import clientesRouter from './routes/clientes'
import veiculosRouter from './routes/veiculos'
import ordensRouter from './routes/ordens'
import pecasRouter from './routes/pecas'
import financeiroRouter from './routes/financeiro'
import authRouter from './routes/auth'
import caixaRouter from './routes/caixa'

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

app.get('/health', (_, res) => res.json({ ok: true }))
app.use('/api/dashboard', dashboardRouter)
app.use('/api/clientes', clientesRouter)
app.use('/api/veiculos', veiculosRouter)
app.use('/api/ordens', ordensRouter)
app.use('/api/pecas', pecasRouter)
app.use('/api/financeiro', financeiroRouter)
app.use('/api/auth', authRouter)
app.use('/api/caixa', caixaRouter)

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err)
  res.status(500).json({ error: 'Erro interno do servidor' })
})

app.listen(PORT, () => {
  console.log(`Backend rodando na porta ${PORT}`)
})
