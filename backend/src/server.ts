// Ponto de partida do backend: cria o servidor, liga as proteções e as rotas
import cors from 'cors'
import express, { type NextFunction, type Request, type Response } from 'express'
import helmet from 'helmet'
import { env } from './env'
import { authRouter } from './routes/auth'
import { tasksRouter } from './routes/tasks'

const app = express()

app.use(helmet()) // cabeçalhos de segurança prontos (e esconde que o servidor é Express)
app.use(cors({ origin: env.FRONTEND_URL })) // só o nosso frontend pode chamar a API pelo navegador
app.use(express.json()) // lê o corpo das requisições em JSON (até 100 KB)

app.use('/api/auth', authRouter)
app.use('/api/tasks', tasksRouter)

// Nenhuma rota acima respondeu
app.use((_req, res) => {
  res.status(404).json({ message: 'Rota não encontrada.' })
})

// Erros inesperados. Os 4 parâmetros avisam ao Express que este é o tratador de erros.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if ((err as { type?: string }).type === 'entity.parse.failed') {
    res.status(400).json({ message: 'O corpo da requisição não é um JSON válido.' })
    return
  }
  console.error(err) // o detalhe fica só no terminal, nunca vai para o usuário
  res.status(500).json({ message: 'Erro interno. Tente de novo mais tarde.' })
})

app.listen(env.PORT, () => {
  console.log(`API rodando em http://localhost:${env.PORT}/api`)
})
