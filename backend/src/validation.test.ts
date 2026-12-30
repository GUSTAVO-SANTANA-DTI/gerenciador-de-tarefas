import { describe, expect, it } from 'vitest'
import { isDate, isMonth, isUuid, parseRegister, parseTask } from './validation'

describe('formatos', () => {
  it('aceita só mês AAAA-MM válido', () => {
    expect(isMonth('2026-12')).toBe(true)
    expect(isMonth('2026-13')).toBe(false)
    expect(isMonth('dezembro')).toBe(false)
  })

  it('aceita só data que existe', () => {
    expect(isDate('2026-02-28')).toBe(true)
    expect(isDate('2026-02-31')).toBe(false)
    expect(isDate('15/12/2026')).toBe(false)
  })

  it('reconhece um UUID', () => {
    expect(isUuid('3f2b9c1e-8d4a-4f6b-9c2d-1a2b3c4d5e6f')).toBe(true)
    expect(isUuid('1 OR 1=1')).toBe(false)
  })
})

describe('parseRegister', () => {
  const user = { name: 'Gustavo', email: '  Gustavo@Email.com ', password: '12345678' }

  it('limpa o e-mail (espaços e maiúsculas)', () => {
    expect(parseRegister(user)).toEqual({
      data: { name: 'Gustavo', email: 'gustavo@email.com', password: '12345678' },
    })
  })

  it('recusa senha curta ou longa demais', () => {
    expect(parseRegister({ ...user, password: '123' })).toHaveProperty('error')
    expect(parseRegister({ ...user, password: 'a'.repeat(73) })).toHaveProperty('error')
  })

  it('recusa e-mail inválido', () => {
    expect(parseRegister({ ...user, email: 'gustavo' })).toHaveProperty('error')
  })
})

describe('parseTask', () => {
  const task = {
    title: '  Criar CRUD de medicamentos  ',
    startDate: '2026-12-01',
    dueDate: '2026-12-05',
    progress: 0,
    priority: 'MEDIUM',
    link: '',
    description: '   ',
    impediment: null,
  }

  it('aceita uma tarefa válida e limpa os textos', () => {
    const result = parseTask(task)
    expect(result).toHaveProperty('data')
    if ('data' in result) {
      expect(result.data.title).toBe('Criar CRUD de medicamentos')
      expect(result.data.link).toBeNull() // texto vazio vira null
      expect(result.data.description).toBeNull()
    }
  })

  it('recusa nome curto e entrega antes do início', () => {
    expect(parseTask({ ...task, title: 'ab' })).toHaveProperty('error')
    expect(parseTask({ ...task, dueDate: '2026-11-30' })).toHaveProperty('error')
  })

  it('recusa progresso fora de 0 a 100 ou quebrado', () => {
    expect(parseTask({ ...task, progress: 101 })).toHaveProperty('error')
    expect(parseTask({ ...task, progress: 50.5 })).toHaveProperty('error')
    expect(parseTask({ ...task, progress: '50' })).toHaveProperty('error')
  })

  it('recusa prioridade desconhecida', () => {
    expect(parseTask({ ...task, priority: 'URGENTE' })).toHaveProperty('error')
  })

  it('recusa link perigoso', () => {
    expect(parseTask({ ...task, link: 'javascript:alert(1)' })).toHaveProperty('error')
    expect(parseTask({ ...task, link: 'https://github.com' })).toHaveProperty('data')
  })
})
