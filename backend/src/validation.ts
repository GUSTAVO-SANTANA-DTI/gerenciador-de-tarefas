// Confere os dados que chegam do frontend.
// Nunca confie no que vem de fora: qualquer um pode chamar a API direto (pelo Postman,
// por exemplo), pulando as telas e a validação do front.

// Resultado de uma validação: ou deu erro (com a mensagem) ou deu certo (com os dados limpos)
type Result<T> = { error: string } | { data: T }

export type RegisterData = { name: string; email: string; password: string }

export type TaskData = {
  title: string
  startDate: Date
  dueDate: Date
  progress: number
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  link: string | null
  description: string | null
  impediment: string | null
}

// Mês no formato 'AAAA-MM'
export function isMonth(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)
}

// Data 'AAAA-MM-DD' que exista de verdade ('2026-02-31' não passa)
export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return !isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

// Formato dos ids gerados pelo banco (UUID)
export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
}

// Texto opcional: tira os espaços e, se ficar vazio, vira null
function optionalText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

export function parseRegister(body: Record<string, unknown>): Result<RegisterData> {
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (name.length < 2 || name.length > 100) {
    return { error: 'O nome precisa ter de 2 a 100 caracteres.' }
  }
  if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Informe um e-mail válido.' }
  }
  // O bcrypt só usa os primeiros 72 bytes da senha, então esse é o limite
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return { error: 'A senha precisa ter de 8 a 72 caracteres.' }
  }
  return { data: { name, email, password } }
}

export function parseTask(body: Record<string, unknown>): Result<TaskData> {
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const { startDate, dueDate, progress, priority } = body
  const link = optionalText(body.link)
  const description = optionalText(body.description)
  const impediment = optionalText(body.impediment)

  if (title.length < 3 || title.length > 200) {
    return { error: 'O nome precisa ter de 3 a 200 caracteres.' }
  }
  if (!isDate(startDate) || !isDate(dueDate)) {
    return { error: 'Informe a data de início e a previsão de entrega.' }
  }
  if (dueDate < startDate) {
    return { error: 'A previsão de entrega não pode ser antes do início.' }
  }
  if (
    typeof progress !== 'number' ||
    !Number.isInteger(progress) ||
    progress < 0 ||
    progress > 100
  ) {
    return { error: 'O progresso precisa ser um número inteiro de 0 a 100.' }
  }
  if (priority !== 'LOW' && priority !== 'MEDIUM' && priority !== 'HIGH') {
    return { error: 'A prioridade precisa ser LOW, MEDIUM ou HIGH.' }
  }
  // Só http(s): impede links perigosos como "javascript:..."
  if (link && (link.length > 500 || !/^https?:\/\//.test(link))) {
    return { error: 'O link precisa começar com http:// ou https:// (até 500 caracteres).' }
  }
  if ((description?.length ?? 0) > 5000 || (impediment?.length ?? 0) > 5000) {
    return { error: 'A descrição e o impedimento podem ter até 5000 caracteres.' }
  }

  return {
    data: {
      title,
      startDate: new Date(startDate + 'T00:00:00Z'),
      dueDate: new Date(dueDate + 'T00:00:00Z'),
      progress,
      priority,
      link,
      description,
      impediment,
    },
  }
}
