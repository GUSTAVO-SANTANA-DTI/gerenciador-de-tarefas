// Rotas de cadastro e login: /api/auth/...
import bcrypt from 'bcrypt'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { createToken } from '../auth'
import { prisma } from '../prisma'
import { parseRegister } from '../validation'

export const authRouter = Router()

// No máximo 20 tentativas a cada 15 minutos por IP.
// Assim ninguém consegue ficar testando milhares de senhas (ataque de força bruta).
authRouter.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: { message: 'Muitas tentativas. Espere alguns minutos e tente de novo.' },
  }),
)

// POST /api/auth/register
authRouter.post('/register', async (req, res) => {
  const result = parseRegister(req.body ?? {})
  if ('error' in result) {
    res.status(400).json({ message: result.error })
    return
  }
  const { name, email, password } = result.data

  const exists = await prisma.user.findUnique({ where: { email } })
  if (exists) {
    res.status(409).json({ message: 'Este e-mail já está cadastrado.' })
    return
  }

  const user = await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 10) }, // salva o hash, nunca a senha
    select: { id: true, name: true, email: true }, // devolve tudo, MENOS a senha
  })
  res.status(201).json({ token: createToken(user.id), user })
})

// POST /api/auth/login
authRouter.post('/login', async (req, res) => {
  const body = req.body ?? {}
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  const user = await prisma.user.findUnique({ where: { email } })

  // A mesma mensagem para e-mail ou senha errados: não revela quais e-mails existem
  if (!user || !(await bcrypt.compare(password, user.password))) {
    res.status(401).json({ message: 'E-mail ou senha inválidos.' })
    return
  }

  res.json({
    token: createToken(user.id),
    user: { id: user.id, name: user.name, email: user.email },
  })
})
