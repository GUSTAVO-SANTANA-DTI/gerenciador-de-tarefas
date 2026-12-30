// Rotas de tarefas: /api/tasks/...
// Todas exigem login, e cada usuário só enxerga e altera as PRÓPRIAS tarefas.
import { Router } from 'express'
import { requireAuth } from '../auth'
import type { Task } from '../generated/prisma/client'
import { prisma } from '../prisma'
import { isMonth, isUuid, parseTask } from '../validation'

export const tasksRouter = Router()

tasksRouter.use(requireAuth) // confere o token antes de qualquer rota abaixo

const NOT_FOUND = { message: 'Tarefa não encontrada.' }

// GET /api/tasks?month=2026-12
tasksRouter.get('/', async (req, res) => {
  const month = req.query.month
  if (!isMonth(month)) {
    res.status(400).json({ message: 'Informe o mês no formato AAAA-MM.' })
    return
  }

  const start = new Date(`${month}-01T00:00:00Z`) // primeiro dia do mês
  const end = new Date(start)
  end.setUTCMonth(end.getUTCMonth() + 1) // primeiro dia do mês seguinte

  const tasks = await prisma.task.findMany({
    where: { userId: res.locals.userId, startDate: { gte: start, lt: end } },
    orderBy: { startDate: 'asc' },
  })
  res.json(tasks.map(toJson))
})

// GET /api/tasks/:id
tasksRouter.get('/:id', async (req, res) => {
  const task = await findOwnTask(req.params.id, res.locals.userId)
  if (!task) {
    res.status(404).json(NOT_FOUND)
    return
  }
  res.json(toJson(task))
})

// POST /api/tasks
tasksRouter.post('/', async (req, res) => {
  const result = parseTask(req.body ?? {})
  if ('error' in result) {
    res.status(400).json({ message: result.error })
    return
  }

  // O dono vem do token, nunca do corpo da requisição
  const task = await prisma.task.create({ data: { ...result.data, userId: res.locals.userId } })
  res.status(201).json(toJson(task))
})

// PUT /api/tasks/:id
tasksRouter.put('/:id', async (req, res) => {
  const task = await findOwnTask(req.params.id, res.locals.userId)
  if (!task) {
    res.status(404).json(NOT_FOUND)
    return
  }

  const result = parseTask(req.body ?? {})
  if ('error' in result) {
    res.status(400).json({ message: result.error })
    return
  }

  const updated = await prisma.task.update({ where: { id: task.id }, data: result.data })
  res.json(toJson(updated))
})

// DELETE /api/tasks/:id
tasksRouter.delete('/:id', async (req, res) => {
  const task = await findOwnTask(req.params.id, res.locals.userId)
  if (!task) {
    res.status(404).json(NOT_FOUND)
    return
  }

  await prisma.task.delete({ where: { id: task.id } })
  res.status(204).end()
})

// Busca a tarefa SÓ se ela for do usuário logado. Tarefa de outro usuário = "não encontrada".
async function findOwnTask(id: string, userId: string) {
  if (!isUuid(id)) return null // id em formato errado nem chega ao banco
  return prisma.task.findFirst({ where: { id, userId } })
}

// O banco devolve as datas como Date; o front usa o texto 'AAAA-MM-DD'
function toJson(task: Task) {
  return {
    ...task,
    startDate: task.startDate.toISOString().slice(0, 10),
    dueDate: task.dueDate.toISOString().slice(0, 10),
  }
}
