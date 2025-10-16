import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  const users = await prisma.user.createMany({
    data: [
      {
        name: 'John Doe',
        email: 'john.doe@example.com'
      },
      {
        name: 'Jane Smith',
        email: 'jane.smith@example.com'
      },
      {
        name: 'Bob Johnson',
        email: 'bob.johnson@example.com'
      }
    ],
    skipDuplicates: true
  })

  console.log(`Created ${users.count} users`)
  console.log('Seeding finished!')
}

main()
  .catch((e) => {
    console.error('Seeding error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })