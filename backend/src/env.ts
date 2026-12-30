// Lê as configurações do arquivo .env e confere as obrigatórias.
// Se faltar algo, o servidor nem sobe: é melhor falhar logo do que rodar inseguro.
import 'dotenv/config'

function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Falta a variável ${name} no arquivo .env`)
  return value
}

export const env = {
  DATABASE_URL: required('DATABASE_URL'),
  JWT_SECRET: required('JWT_SECRET'),
  PORT: Number(process.env.PORT ?? 3333),
  FRONTEND_URL: process.env.FRONTEND_URL ?? 'http://localhost:5173',
}

// Um segredo curto é fácil de adivinhar, e quem adivinha consegue criar tokens falsos
if (env.JWT_SECRET.length < 32) {
  throw new Error('O JWT_SECRET precisa ter pelo menos 32 caracteres')
}
