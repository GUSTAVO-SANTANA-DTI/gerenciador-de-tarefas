import { describe, expect, it } from 'vitest'
import type { TaskInput } from './types'
import { formatDate, formatMonth, shiftMonth, validateTask } from './utils'

describe('datas', () => {
  it('avança e volta meses, virando o ano', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
  })

  it('formata mês e data', () => {
    expect(formatMonth('2026-12')).toBe('Dezembro de 2026')
    expect(formatDate('2026-12-15')).toBe('15/12')
  })
})

describe('validateTask', () => {
  const task: TaskInput = {
    title: 'Criar CRUD de medicamentos',
    startDate: '2026-12-01',
    dueDate: '2026-12-05',
    progress: 0,
    priority: 'MEDIUM',
    link: null,
    description: null,
    impediment: null,
  }

  it('aceita uma tarefa válida', () => {
    expect(validateTask(task)).toBeNull()
  })

  it('recusa nome com menos de 3 letras', () => {
    expect(validateTask({ ...task, title: 'ab' })).not.toBeNull()
  })

  it('recusa entrega antes do início', () => {
    expect(validateTask({ ...task, dueDate: '2026-11-30' })).not.toBeNull()
  })

  it('recusa link sem http:// ou https://', () => {
    expect(validateTask({ ...task, link: 'github.com' })).not.toBeNull()
    expect(validateTask({ ...task, link: 'https://github.com' })).toBeNull()
  })
})
