// Formato dos dados usados no projeto

export type User = {
  id: string
  name: string
  email: string
}

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH'

export type Task = {
  id: string
  userId: string // dono da tarefa
  title: string
  startDate: string // data no formato 'AAAA-MM-DD'
  dueDate: string // previsão de entrega
  progress: number // de 0 a 100
  priority: Priority
  link: string | null // null = não preenchido
  description: string | null
  impediment: string | null // preenchido = tarefa impedida
}

// O que o formulário envia (id e userId quem define é a API)
export type TaskInput = Omit<Task, 'id' | 'userId'>
