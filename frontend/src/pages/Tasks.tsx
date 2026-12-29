import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { listTasks } from '../api'
import type { Task } from '../types'
import { currentMonth, formatDate, formatMonth, shiftMonth } from '../utils'

// Lista das tarefas do mês
export default function Tasks() {
  // O mês fica no endereço (ex.: /?month=2026-12). Sem ele, usa o mês atual.
  const [searchParams, setSearchParams] = useSearchParams()
  const month = searchParams.get('month') ?? currentMonth()

  const [tasks, setTasks] = useState<Task[] | null>(null) // null = carregando
  const [error, setError] = useState('')

  // Busca as tarefas toda vez que o mês muda
  useEffect(() => {
    listTasks(month)
      .then(setTasks)
      .catch((err) => setError(err.message))
  }, [month])

  function changeMonth(amount: number) {
    setTasks(null) // mostra "Carregando..." enquanto busca o novo mês
    setSearchParams({ month: shiftMonth(month, amount) })
  }

  return (
    <>
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => changeMonth(-1)} className="btn-secondary" title="Mês anterior">
            ‹
          </button>
          <h1 className="w-48 text-center text-xl font-semibold">{formatMonth(month)}</h1>
          <button onClick={() => changeMonth(1)} className="btn-secondary" title="Próximo mês">
            ›
          </button>
        </div>
        <Link to="/tasks/new" className="btn-primary">
          + Nova tarefa
        </Link>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      {!tasks && !error && <p className="py-20 text-center text-slate-400">Carregando...</p>}

      {tasks?.length === 0 && (
        <p className="py-20 text-center text-slate-500">Nenhuma tarefa neste mês.</p>
      )}

      {tasks && tasks.length > 0 && (
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-slate-400">
            <tr className="border-b border-slate-200">
              <th className="pb-3 font-medium">Início</th>
              <th className="pb-3 font-medium">Tarefa</th>
              <th className="pb-3 font-medium">Progresso</th>
              <th className="pb-3 font-medium">Entrega</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id} className="border-b border-slate-100">
                <td className="w-16 py-4 text-slate-500">{formatDate(task.startDate)}</td>
                <td className="py-4 pr-4">
                  <Link
                    to={`/tasks/${task.id}`}
                    className={`font-medium hover:text-indigo-600 ${task.progress === 100 ? 'text-slate-400' : ''}`}
                  >
                    {task.title}
                  </Link>
                  {task.impediment && <p className="mt-1 text-red-600">● Impedida</p>}
                </td>
                <td className="w-36 py-4">
                  <div className="flex items-center gap-2">
                    <div className="hidden h-1.5 w-20 rounded-full bg-slate-100 sm:block">
                      <div
                        className={`h-full rounded-full ${task.progress === 100 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>
                    {task.progress}%
                  </div>
                </td>
                <td className="w-16 py-4 text-slate-500">{formatDate(task.dueDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
