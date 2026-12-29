import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { getUser, login, register } from '../api'

// Tela de login. A mesma tela serve para criar conta.
export default function Login() {
  const navigate = useNavigate()
  const [isRegister, setIsRegister] = useState(false) // false = entrar, true = criar conta
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  // Já está logado? Vai direto para as tarefas
  if (getUser()) return <Navigate to="/" />

  async function handleSubmit(event: FormEvent) {
    event.preventDefault() // impede o navegador de recarregar a página
    setError('')
    try {
      if (isRegister) {
        await register(name, email, password)
      } else {
        await login(email, password)
      }
      navigate('/')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="mx-auto max-w-sm px-6 pt-24">
      <h1 className="text-center text-2xl font-semibold">
        {isRegister ? 'Criar conta' : 'Entrar'}
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {isRegister && (
          <div>
            <label htmlFor="name" className="label">
              Nome
            </label>
            <input
              id="name"
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className="label">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            className="input"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="label">
            Senha
          </label>
          <input
            id="password"
            type="password"
            className="input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={isRegister ? 8 : undefined}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" className="btn-primary w-full">
          {isRegister ? 'Criar conta' : 'Entrar'}
        </button>
      </form>

      <button
        onClick={() => setIsRegister(!isRegister)}
        className="mt-6 w-full text-center text-sm text-indigo-600"
      >
        {isRegister ? 'Já tenho conta' : 'Criar uma conta'}
      </button>

      {/* Temporário: conta para testar enquanto o backend não existe */}
      <p className="mt-10 text-center text-xs text-slate-400">
        Conta de teste: demo@email.com / 12345678
      </p>
    </div>
  )
}
