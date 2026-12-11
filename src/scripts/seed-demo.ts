import 'dotenv/config'

const groupId = 'final-demo'

const participants = [
  { id: 'final-demo-participant-1', name: 'Alex' },
  { id: 'final-demo-participant-2', name: 'Blair' },
  { id: 'final-demo-participant-3', name: 'Casey' },
]

const expenses = [
  {
    id: 'final-demo-expense-1',
    title: 'Team dinner',
    amount: 6000,
    expenseDate: new Date('2026-12-09T00:00:00Z'),
    paidById: participants[0].id,
    paidForIds: participants.map(({ id }) => id),
  },
  {
    id: 'final-demo-expense-2',
    title: 'Taxi',
    amount: 2400,
    expenseDate: new Date('2026-12-10T00:00:00Z'),
    paidById: participants[1].id,
    paidForIds: [participants[0].id, participants[1].id],
  },
  {
    id: 'final-demo-expense-3',
    title: 'Groceries',
    amount: 8500,
    expenseDate: new Date('2026-12-11T00:00:00Z'),
    paidById: participants[2].id,
    paidForIds: participants.map(({ id }) => id),
  },
]

async function seed(
  prisma: typeof import('@/lib/prisma').prisma,
) {
  await prisma.group.upsert({
    where: { id: groupId },
    create: {
      id: groupId,
      name: 'Final demo',
      currency: '$',
      currencyCode: 'USD',
      closedAt: new Date(),
    },
    update: {
      name: 'Final demo',
      currency: '$',
      currencyCode: 'USD',
      closedAt: new Date(),
    },
  })

  for (const participant of participants) {
    await prisma.participant.upsert({
      where: { id: participant.id },
      create: { ...participant, groupId },
      update: { name: participant.name, groupId },
    })
  }

  for (const expense of expenses) {
    const { paidForIds, ...expenseData } = expense
    const paidFor = paidForIds.map((participantId) => ({
      participantId,
      shares: 1,
    }))

    await prisma.expense.upsert({
      where: { id: expense.id },
      create: {
        ...expenseData,
        groupId,
        categoryId: 0,
        splitMode: 'EVENLY',
        paidFor: { createMany: { data: paidFor } },
      },
      update: {
        ...expenseData,
        groupId,
        categoryId: 0,
        splitMode: 'EVENLY',
        paidFor: {
          deleteMany: {},
          createMany: { data: paidFor },
        },
      },
    })
  }
}

async function main() {
  const connectionString = process.env.POSTGRES_PRISMA_URL
  if (connectionString) {
    const url = new URL(connectionString)
    if (url.pathname === '/' || url.pathname === '') {
      url.pathname = '/postgres'
      process.env.POSTGRES_PRISMA_URL = url.toString()
    }
  }

  const { prisma } = await import('@/lib/prisma')
  try {
    await seed(prisma)
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
