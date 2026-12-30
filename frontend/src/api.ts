// Funções que conversam com o backend (a API).
// As telas só chamam estas funções e não sabem como a comunicação acontece.

import type { Task, TaskInput, User } from './types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333/api'

// ---------- Usuário logado ----------

// O usuário logado e o token ficam salvos no navegador. null = ninguém logado.
export function getUser(): User | null {
  const saved = localStorage.getItem('user')
  return saved ? JSON.parse(saved) : null
}

export function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

function saveLogin(token: string, user: User) {
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
}

// ---------- Requisição ----------

// Chama a API já com o token e devolve a resposta. Se der erro, lança a mensagem da API.
async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const token = localStorage.getItem('token')
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(API_URL + path, { method, headers, body: JSON.stringify(body) })
  } catch {
    throw new Error('Não foi possível conectar ao servidor.')
  }

  // Estava logado e a API recusou o token (expirou)? Sai e volta para o login.
  if (response.status === 401 && getUser()) {
    logout()
    window.location.assign('/login')
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.message ?? 'Algo deu errado. Tente de novo.')
  }

  // 204 = deu certo, mas não tem corpo (é o caso do DELETE)
  return response.status === 204 ? (undefined as T) : response.json()
}

// ---------- Login e cadastro ----------

type LoginResponse = { token: string; user: User }

export async function login(email: string, password: string): Promise<User> {
  const data = await request<LoginResponse>('/auth/login', 'POST', { email, password })
  saveLogin(data.token, data.user)
  return data.user
}

export async function register(name: string, email: string, password: string): Promise<User> {
  const data = await request<LoginResponse>('/auth/register', 'POST', { name, email, password })
  saveLogin(data.token, data.user)
  return data.user
}

// ---------- Tarefas ----------

export function listTasks(month: string) {
  return request<Task[]>(`/tasks?month=${encodeURIComponent(month)}`)
}

export function getTask(id: string) {
  return request<Task>(`/tasks/${encodeURIComponent(id)}`)
}

export function createTask(input: TaskInput) {
  return request<Task>('/tasks', 'POST', input)
}

export function updateTask(id: string, input: TaskInput) {
  return request<Task>(`/tasks/${encodeURIComponent(id)}`, 'PUT', input)
}

export function deleteTask(id: string) {
  return request<void>(`/tasks/${encodeURIComponent(id)}`, 'DELETE')
}
