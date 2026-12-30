// Dados de exemplo para testar: npm run db:seed
// Cria o usuário demo@email.com (senha 12345678) com tarefas do mês atual.
import bcrypt from 'bcrypt'
import { prisma } from '../src/prisma'

// Data a partir de hoje: day(-3) = 3 dias atrás
function day(offset: number): Date {
  const now = new Date()
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + offset))
}

const email = 'demo@email.com'

// Apaga o demo antigo (e as tarefas dele) para sempre recomeçar do zero
await prisma.user.deleteMany({ where: { email } })

await prisma.user.create({
  data: {
    name: 'Usuário Demo',
    email,
    password: await bcrypt.hash('12345678', 10),
    tasks: {
      create: [
        {
          title: 'Criar CRUD de medicamentos',
          startDate: day(-6),
          dueDate: day(3),
          progress: 80,
          link: 'https://github.com/',
        },
        {
          title: 'Corrigir cálculo de desconto no carrinho',
          startDate: day(-3),
          dueDate: day(5),
          progress: 40,
          priority: 'HIGH',
          impediment: 'Aguardando o PO confirmar a regra de desconto.',
        },
        {
          title: 'Testar fluxo de login e recuperação de senha',
          startDate: day(-4),
          dueDate: day(1),
          progress: 30,
        },
        {
          title: 'Configurar pipeline de deploy',
          startDate: day(-7),
          dueDate: day(4),
          progress: 60,
        },
        {
          title: 'Paginação na listagem de pacientes',
          startDate: day(-12),
          dueDate: day(-8),
          progress: 100,
        },
      ],
    },
  },
})

console.log('Seed pronto: entre com demo@email.com / 12345678')
await prisma.$disconnect()
