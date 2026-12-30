// Login com token (JWT): cria o token no login e confere o token em cada requisição
import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from './env'

// Cria um token que diz "este é o usuário X". Ele vale por 7 dias.
export function createToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, { subject: userId, expiresIn: '7d', algorithm: 'HS256' })
}

// Middleware: roda ANTES das rotas de tarefas. Sem um token válido, responde 401 e para ali.
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  // O front envia o cabeçalho "Authorization: Bearer <token>"
  const [type, token] = (req.headers.authorization ?? '').split(' ')
  if (type !== 'Bearer' || !token) {
    res.status(401).json({ message: 'Faça login para continuar.' })
    return
  }

  try {
    // Confere a assinatura e a validade. Token alterado ou vencido cai no catch.
    const { sub } = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }) as jwt.JwtPayload
    if (!sub) throw new Error('Token sem usuário')

    res.locals.userId = sub // quem está logado: as rotas usam para filtrar os dados
    next()
  } catch {
    res.status(401).json({ message: 'Sua sessão expirou. Faça login novamente.' })
  }
}
