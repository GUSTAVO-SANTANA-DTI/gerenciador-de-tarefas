// Funções que conversam com o backend.
//
// ⚠️ O backend ainda não existe. Por enquanto, os dados ficam salvos no próprio
// navegador (localStorage), fingindo ser o banco de dados. Quando a API ficar
// pronta, só este arquivo muda: cada função passa a usar fetch() na rota que
// está no comentário acima dela.

import type { Task, TaskInput, User } from './types'
import { toDateString } from './utils'

// ---------- Banco de dados simulado ----------

type Database = {
  users: (User & { password: string })[]
  tasks: Task[]
}

function loadDatabase(): Database {
  const saved = localStorage.getItem('db')
  if (saved) return JSON.parse(saved)

  // Primeira vez: cria os dados de exemplo
  const db = createExampleData()
  saveDatabase(db)
  return db
}

function saveDatabase(db: Database) {
  localStorage.setItem('db', JSON.stringify(db))
}

// ---------- Usuário logado ----------

// O usuário logado fica salvo no navegador. null = ninguém logado.
export function getUser(): User | null {
  const saved = localStorage.getItem('user')
  return saved ? JSON.parse(saved) : null
}

export function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

function saveLogin(user: User) {
  localStorage.setItem('token', 'token-de-teste') // o backend vai devolver um token JWT de verdade
  localStorage.setItem('user', JSON.stringify(user))
}

function loggedUserId(): string {
  const user = getUser()
  if (!user) throw new Error('Faça login novamente.')
  return user.id
}

// ---------- Login e cadastro ----------

// POST /api/auth/login
export async function login(email: string, password: string): Promise<User> {
  const db = loadDatabase()
  const found = db.users.find((user) => user.email === email && user.password === password)
  if (!found) throw new Error('E-mail ou senha inválidos.')

  const user = { id: found.id, name: found.name, email: found.email } // sem a senha
  saveLogin(user)
  return user
}

// POST /api/auth/register
export async function register(name: string, email: string, password: string): Promise<User> {
  const db = loadDatabase()
  if (db.users.some((user) => user.email === email)) {
    throw new Error('Este e-mail já está cadastrado.')
  }

  const user = { id: crypto.randomUUID(), name, email }
  db.users.push({ ...user, password })
  saveDatabase(db)
  saveLogin(user)
  return user
}

// ---------- Tarefas ----------

// GET /api/tasks?month=2026-12
export async function listTasks(month: string): Promise<Task[]> {
  const userId = loggedUserId()
  return loadDatabase()
    .tasks.filter((task) => task.userId === userId && task.startDate.startsWith(month))
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
}

// GET /api/tasks/:id
export async function getTask(id: string): Promise<Task> {
  const userId = loggedUserId()
  const task = loadDatabase().tasks.find((task) => task.id === id && task.userId === userId)
  if (!task) throw new Error('Tarefa não encontrada.')
  return task
}

// POST /api/tasks
export async function createTask(input: TaskInput): Promise<Task> {
  const db = loadDatabase()
  const task = { ...clean(input), id: crypto.randomUUID(), userId: loggedUserId() }
  db.tasks.push(task)
  saveDatabase(db)
  return task
}

// PUT /api/tasks/:id
export async function updateTask(id: string, input: TaskInput): Promise<Task> {
  const task = await getTask(id) // confere se a tarefa existe e é do usuário
  const updated = { ...task, ...clean(input) }
  const db = loadDatabase()
  db.tasks = db.tasks.map((item) => (item.id === id ? updated : item))
  saveDatabase(db)
  return updated
}

// DELETE /api/tasks/:id
export async function deleteTask(id: string): Promise<void> {
  await getTask(id) // confere se a tarefa existe e é do usuário
  const db = loadDatabase()
  db.tasks = db.tasks.filter((task) => task.id !== id)
  saveDatabase(db)
}

// Tira espaços sobrando e salva campos opcionais vazios como null
function clean(input: TaskInput): TaskInput {
  return {
    ...input,
    title: input.title.trim(),
    link: input.link?.trim() || null,
    description: input.description?.trim() || null,
    impediment: input.impediment?.trim() || null,
  }
}

// ---------- Dados de exemplo ----------

function createExampleData(): Database {
  // Data a partir de hoje: day(-3) = 3 dias atrás
  function day(offset: number) {
    const date = new Date()
    date.setDate(date.getDate() + offset)
    return toDateString(date)
  }

  function exampleTask(title: string, start: number, due: number, progress: number): Task {
    return {
      id: crypto.randomUUID(),
      userId: 'demo',
      title,
      startDate: day(start),
      dueDate: day(due),
      progress,
      priority: 'MEDIUM',
      link: null,
      description: null,
      impediment: null,
    }
  }

  return {
    users: [{ id: 'demo', name: 'Usuário Demo', email: 'demo@email.com', password: '12345678' }],
    tasks: [
      { ...exampleTask('Criar CRUD de medicamentos', -6, 3, 80), link: 'https://github.com/' },
      {
        ...exampleTask('Corrigir cálculo de desconto no carrinho', -3, 5, 40),
        priority: 'HIGH',
        impediment: 'Aguardando o PO confirmar a regra de desconto.',
      },
      exampleTask('Testar fluxo de login e recuperação de senha', -4, 1, 30),
      exampleTask('Configurar pipeline de deploy', -7, 4, 60),
      exampleTask('Paginação na listagem de pacientes', -12, -8, 100),
      exampleTask('Tela de cadastro de pacientes', -40, -33, 100),
    ],
  }
}
