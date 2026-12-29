import {
  createBrowserRouter,
  Link,
  Navigate,
  Outlet,
  RouterProvider,
  useNavigate,
} from 'react-router'
import { getUser, logout } from './api'
import Login from './pages/Login'
import TaskForm from './pages/TaskForm'
import Tasks from './pages/Tasks'

// Moldura das páginas de quem está logado: cabeçalho em cima e a página embaixo
function Layout() {
  const navigate = useNavigate()
  const user = getUser()

  // Ninguém logado? Manda para o login
  if (!user) return <Navigate to="/login" />

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <>
      <header className="border-b border-slate-100">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <span className="flex size-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
              ✓
            </span>
            Tarefas
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-slate-500">{user.name}</span>
            <button onClick={handleLogout} className="font-medium text-slate-600">
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <Outlet /> {/* aqui entra a página da rota atual */}
      </main>
    </>
  )
}

// Mapa de rotas: qual página aparece em cada endereço
const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    element: <Layout />, // as páginas abaixo ficam dentro do Layout
    children: [
      { path: '/', element: <Tasks /> },
      { path: '/tasks/new', element: <TaskForm /> },
      { path: '/tasks/:id', element: <TaskForm /> },
    ],
  },
  { path: '*', element: <Navigate to="/" /> }, // endereço desconhecido volta para o início
])

export default function App() {
  return <RouterProvider router={router} />
}
