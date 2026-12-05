// Removes artifacts created by scripts/smoke-auth.ps1 so the smoke test is
// repeatable without polluting the demo dataset.
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  const users = await db.user.findMany({ where: { email: { startsWith: 'qa+' } }, select: { id: true, email: true } })
  for (const user of users) {
    await db.membership.deleteMany({ where: { userId: user.id } })
    await db.notification.deleteMany({ where: { userId: user.id } })
    await db.auditLog.deleteMany({ where: { userId: user.id } })
    await db.authSession.deleteMany({ where: { userId: user.id } })
    await db.authToken.deleteMany({ where: { userId: user.id } })
    await db.user.delete({ where: { id: user.id } })
    console.log('removed test user', user.email)
  }
  const contacts = await db.contactMessage.deleteMany({ where: { email: 'qa@example.com' } })
  console.log('removed test contact messages:', contacts.count)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await db.$disconnect()
  })
