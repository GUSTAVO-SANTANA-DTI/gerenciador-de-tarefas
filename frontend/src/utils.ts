// Funções auxiliares: datas e validação.
// Datas são textos 'AAAA-MM-DD' e meses são 'AAAA-MM'.

import type { TaskInput } from './types'

const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

// Date => '2026-12-29'
export function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Hoje, ex.: '2026-12-29'
export function today(): string {
  return toDateString(new Date())
}

// Mês atual, ex.: '2026-12'
export function currentMonth(): string {
  return today().slice(0, 7)
}

// Anda meses para frente ou para trás: shiftMonth('2026-12', 1) => '2027-01'
export function shiftMonth(month: string, amount: number): string {
  const [year, monthNumber] = month.split('-').map(Number)
  const date = new Date(year, monthNumber - 1 + amount, 1)
  return toDateString(date).slice(0, 7)
}

// '2026-12' => 'Dezembro de 2026'
export function formatMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  return `${MONTHS[monthNumber - 1]} de ${year}`
}

// '2026-12-15' => '15/12'
export function formatDate(date: string): string {
  const [, month, day] = date.split('-')
  return `${day}/${month}`
}

// Confere os dados da tarefa. Retorna a mensagem de erro, ou null se estiver tudo certo.
export function validateTask(task: TaskInput): string | null {
  if (task.title.trim().length < 3) {
    return 'O nome precisa ter pelo menos 3 caracteres.'
  }
  if (!task.startDate || !task.dueDate) {
    return 'Informe a data de início e a previsão de entrega.'
  }
  if (task.dueDate < task.startDate) {
    return 'A previsão de entrega não pode ser antes do início.'
  }
  if (task.link && !/^https?:\/\//.test(task.link)) {
    return 'O link precisa começar com http:// ou https://'
  }
  return null
}
