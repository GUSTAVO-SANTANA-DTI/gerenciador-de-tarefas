# Gerenciador de Tarefas — Backend

API REST em Node.js + Express + TypeScript, com Prisma e PostgreSQL.

## Rodando pela primeira vez

Precisa de **Node.js 24** e **Docker Desktop**.

```bash
cd backend
npm install                 # instala as dependências e gera o cliente do Prisma
cp .env.example .env        # depois preencha o JWT_SECRET (veja o comentário no arquivo)
docker compose up -d        # sobe o PostgreSQL
npm run db:migrate          # cria as tabelas
npm run db:seed             # (opcional) cria o usuário demo@email.com / 12345678
npm run dev                 # API em http://localhost:3333/api
```

Nos outros dias, basta `docker compose up -d` e `npm run dev`.

## Scripts

| Comando              | O que faz                                                  |
| -------------------- | ---------------------------------------------------------- |
| `npm run dev`        | Roda a API e reinicia sozinha ao salvar um arquivo         |
| `npm start`          | Roda a API (sem reiniciar sozinha)                         |
| `npm run typecheck`  | Confere os tipos do TypeScript                             |
| `npm run lint`       | Procura problemas no código (Oxlint)                       |
| `npm run format`     | Formata os arquivos (Prettier)                             |
| `npm test`           | Roda os testes (Vitest)                                    |
| `npm run db:migrate` | Aplica as mudanças do `schema.prisma` no banco             |
| `npm run db:seed`    | Recria o usuário demo com tarefas de exemplo               |

## Arquivos

```
prisma/
  schema.prisma     tabelas do banco (User e Task)
  migrations/       histórico de mudanças do banco (gerado pelo db:migrate)
  seed.ts           dados de exemplo
src/
  server.ts         cria o servidor: proteções, rotas e tratamento de erros
  env.ts            lê o .env e para tudo se faltar algo
  prisma.ts         conexão com o banco
  auth.ts           cria e confere o token (JWT)
  validation.ts     confere os dados que chegam (+ validation.test.ts)
  routes/
    auth.ts         POST /api/auth/register e /api/auth/login
    tasks.ts        CRUD de /api/tasks
docker-compose.yml  PostgreSQL em container
prisma.config.ts    configuração do Prisma
```

Cada requisição passa por: **rota** → **middleware** (confere o token) → **validação** → **Prisma** (banco).

## Segurança

- Senha salva com **bcrypt**, nunca em texto puro, e nunca devolvida pela API.
- **JWT** assinado com um segredo de no mínimo 32 caracteres, que vale 7 dias.
- Todas as rotas de tarefas exigem token, e cada usuário só vê e altera as **próprias** tarefas (as dos outros respondem 404).
- O dono da tarefa vem do token, nunca do corpo da requisição.
- Todos os dados são validados no backend, mesmo que o front já valide.
- No máximo **20 tentativas** de login/cadastro a cada 15 minutos por IP (`express-rate-limit`).
- **helmet** (cabeçalhos de segurança) e **CORS** liberado só para o frontend.
- O Prisma protege contra SQL injection.
- Erros inesperados aparecem só no terminal; o usuário recebe apenas uma mensagem genérica.
- O `.env` com os segredos não vai para o GitHub.

## Detalhes do package.json

- `overrides`: força versões corrigidas de duas dependências internas do Prisma que tinham alertas de segurança (`npm audit` = 0).
- `allowScripts`: o npm 11 só roda scripts de instalação dos pacotes aprovados. Estes quatro precisam deles: bcrypt, prisma, @prisma/engines e esbuild (usado pelo tsx).
