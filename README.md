# Gerenciador de Tarefas

Um lugar simples para organizar tarefas de desenvolvimento de software, mês a mês: nome, datas,
progresso, prioridade, link, descrição e impedimento.

📄 Documento técnico: [docs/Gerenciador-de-Tarefas-Projeto.pdf](docs/Gerenciador-de-Tarefas-Projeto.pdf)

## Estrutura

```
projetofinal/
  frontend/   React + TypeScript + Tailwind
  backend/    Node.js + Express + Prisma + PostgreSQL
  docs/       documentação do projeto
```

## Como rodar

Precisa de **Node.js 24** e **Docker Desktop**. Use dois terminais:

```bash
# Terminal 1 — API (na primeira vez, siga o passo a passo do backend/README.md)
cd backend
docker compose up -d
npm run dev

# Terminal 2 — telas
cd frontend
npm run dev     # abre em http://localhost:5173
```

Depois de rodar `npm run db:seed` no backend, entre com **demo@email.com** / **12345678**.
