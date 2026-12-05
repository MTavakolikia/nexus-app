/* Backfills credentials for demo users created before real auth existed.
 * Safe to re-run: only touches users without a password hash. */
import { PrismaClient } from '@prisma/client'
import { DEMO_PASSWORD, hashPassword } from '../src/lib/password'

const db = new PrismaClient()

async function main() {
  const hash = hashPassword(DEMO_PASSWORD)
  const result = await db.user.updateMany({
    where: { passwordHash: null },
    data: { passwordHash: hash, emailVerifiedAt: new Date() },
  })
  console.log(`Backfilled credentials for ${result.count} user(s). Demo password: ${DEMO_PASSWORD}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await db.$disconnect()
  })
