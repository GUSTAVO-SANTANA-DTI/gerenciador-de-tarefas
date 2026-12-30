import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { createTask, deleteTask, getTask, updateTask } from '../api'
import type { Priority, TaskInput } from '../types'
import { today, validateTask } from '../utils'

// Formulário de tarefa. Serve para criar (/tasks/new) e para editar (/tasks/:id).
export default function TaskForm() {
  const { id } = useParams() // na edição vem o id da tarefa; na criação vem vazio
  const navigate = useNavigate()

  const [form, setForm] = useState<TaskInput>({
    title: '',
    startDate: today(),
    dueDate: '',
    progress: 0,
    priority: 'MEDIUM',
    link: '',
    description: '',
    impediment: '',
  })
  const [isLoading, setIsLoading] = useState(Boolean(id)) // só carrega algo na edição
  const [error, setError] = useState('')

  // Na edição: busca a tarefa e preenche o formulário
  useEffect(() => {
    if (!id) return
    getTask(id)
      .then(setForm)
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [id])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const validationError = validateTask(form)
    if (validationError) {
      setError(validationError)
      return
    }

    try {
      if (id) {
        await updateTask(id, form)
      } else {
        await createTask(form)
      }
      navigate(`/?month=${form.startDate.slice(0, 7)}`) // volta para o mês da tarefa
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function handleDelete() {
    if (!id || !confirm('Excluir esta tarefa?')) return
    try {
      await deleteTask(id)
      navigate(`/?month=${form.startDate.slice(0, 7)}`)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (isLoading) return <p className="text-slate-400">Carregando...</p>

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-6">
      <h1 className="mb-8 text-2xl font-semibold">{id ? 'Editar tarefa' : 'Nova tarefa'}</h1>

      <div>
        <label htmlFor="title" className="label">
          Nome da tarefa
        </label>
        <input
          id="title"
          className="input"
          maxLength={200}
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="startDate" className="label">
            Início
          </label>
          <input
            id="startDate"
            type="date"
            className="input"
            value={form.startDate}
            onChange={(event) => setForm({ ...form, startDate: event.target.value })}
          />
        </div>
        <div>
          <label htmlFor="dueDate" className="label">
            Previsão de entrega
          </label>
          <input
            id="dueDate"
            type="date"
            className="input"
            value={form.dueDate}
            onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
          />
        </div>
      </div>

      <div>
        <label htmlFor="progress" className="label">
          Progresso: {form.progress}%
        </label>
        <input
          id="progress"
          type="range"
          min={0}
          max={100}
          step={5}
          className="w-full accent-indigo-600"
          value={form.progress}
          onChange={(event) => setForm({ ...form, progress: Number(event.target.value) })}
        />
      </div>

      <div>
        <label htmlFor="priority" className="label">
          Prioridade
        </label>
        <select
          id="priority"
          className="input"
          value={form.priority}
          onChange={(event) => setForm({ ...form, priority: event.target.value as Priority })}
        >
          <option value="LOW">Baixa</option>
          <option value="MEDIUM">Média</option>
          <option value="HIGH">Alta</option>
        </select>
      </div>

      <div>
        <label htmlFor="link" className="label">
          Link (opcional)
          {form.link && (
            <a href={form.link} target="_blank" className="ml-2 text-indigo-600">
              abrir ↗
            </a>
          )}
        </label>
        <input
          id="link"
          className="input"
          placeholder="https://"
          value={form.link ?? ''}
          onChange={(event) => setForm({ ...form, link: event.target.value })}
        />
      </div>

      <div>
        <label htmlFor="description" className="label">
          Descrição (opcional)
        </label>
        <textarea
          id="description"
          rows={3}
          className="input"
          value={form.description ?? ''}
          onChange={(event) => setForm({ ...form, description: event.target.value })}
        />
      </div>

      <div>
        <label htmlFor="impediment" className="label">
          Impedimento (opcional)
        </label>
        <textarea
          id="impediment"
          rows={2}
          className="input"
          placeholder="Se preencher, a tarefa aparece como impedida na lista."
          value={form.impediment ?? ''}
          onChange={(event) => setForm({ ...form, impediment: event.target.value })}
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3 border-t border-slate-100 pt-6">
        {id && (
          <button type="button" onClick={handleDelete} className="text-sm text-red-600">
            Excluir
          </button>
        )}
        <button type="button" onClick={() => navigate(-1)} className="btn-secondary ml-auto">
          Cancelar
        </button>
        <button type="submit" className="btn-primary">
          Salvar
        </button>
      </div>
    </form>
  )
}
