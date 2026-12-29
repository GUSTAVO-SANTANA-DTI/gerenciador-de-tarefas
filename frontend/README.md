# Gerenciador de Tarefas — Frontend

React + TypeScript + Vite + Tailwind CSS + React Router.

> Enquanto o backend não existe, os dados ficam salvos no `localStorage` do navegador
> (veja [src/api.ts](src/api.ts)). Conta de teste: **demo@email.com** / **12345678**.

## Começando

```bash
npm install     # só na primeira vez
npm run dev     # abre em http://localhost:5173
```

## Scripts

| Comando          | O que faz                                    |
| ---------------- | -------------------------------------------- |
| `npm run dev`    | Roda o projeto com atualização automática    |
| `npm run build`  | Checa os tipos e gera a versão final (dist/) |
| `npm run lint`   | Procura problemas no código (Oxlint)         |
| `npm run format` | Formata todos os arquivos (Prettier)         |
| `npm test`       | Roda os testes (Vitest)                      |

## Arquivos

```
src/
  main.tsx          ponto de partida: desenha o App na página
  App.tsx           rotas + cabeçalho (só deixa entrar quem está logado)
  pages/
    Login.tsx       login e cadastro na mesma tela
    Tasks.tsx       lista de tarefas do mês
    TaskForm.tsx    criar e editar tarefa
  api.ts            todas as funções de dados (login, listTasks, createTask...)
  types.ts          tipos User e Task
  utils.ts          datas, meses e validação da tarefa
  utils.test.ts     testes das funções de utils.ts
  index.css         Tailwind + classes reutilizáveis (input, btn-primary...)
```

## Como os dados fluem

```
Tela (ex.: Tasks.tsx)
  └─ chama listTasks(month)       ← api.ts
        └─ hoje: lê do localStorage
        └─ depois: fetch('http://localhost:3333/api/tasks?month=...')
```

As telas não sabem de onde os dados vêm. Quando o backend ficar pronto, só o `api.ts` muda.
