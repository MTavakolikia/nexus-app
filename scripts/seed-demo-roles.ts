/* Adds demo accounts for the roles not covered by the main seed (USER and
 * SUPER_ADMIN) so every authorization tier can be exercised from the login
 * screen. Safe to re-run: existing accounts are updated, not duplicated. */
import { PrismaClient } from '@prisma/client'
import { DEMO_PASSWORD, hashPassword } from '../src/lib/password'

const db = new PrismaClient()

const EXTRA_USERS = [
  {
    email: 'viewer@acme.dev',
    name: 'Vera Viewer',
    title: 'Read-only Analyst',
    role: 'USER',
    avatarColor: '#64748b',
  },
  {
    email: 'root@acme.dev',
    name: 'Riley Root',
    title: 'Super Administrator',
    role: 'SUPER_ADMIN',
    avatarColor: '#111827',
  },
] as const

async function main() {
  const org = await db.organization.findUnique({ where: { slug: 'acme' } })
  if (!org) throw new Error('Workspace not found. Run `npm run db:seed` first.')

  const team = await db.team.findFirst({ where: { orgId: org.id }, orderBy: { name: 'asc' } })

  for (const user of EXTRA_USERS) {
    const record = await db.user.upsert({
      where: { email: user.email },
      update: { name: user.name, title: user.title, role: user.role },
      create: {
        email: user.email,
        name: user.name,
        title: user.title,
        role: user.role,
        avatarColor: user.avatarColor,
        orgId: org.id,
        passwordHash: hashPassword(DEMO_PASSWORD),
        emailVerifiedAt: new Date(),
      },
    })

    if (!record.passwordHash) {
      await db.user.update({
        where: { id: record.id },
        data: { passwordHash: hashPassword(DEMO_PASSWORD), emailVerifiedAt: new Date() },
      })
    }

    if (team) {
      await db.membership.upsert({
        where: { userId_teamId: { userId: record.id, teamId: team.id } },
        update: {},
        create: { userId: record.id, teamId: team.id, role: 'member' },
      })
    }

    console.log(`demo role ready: ${user.email} (${user.role})`)
  }

  console.log(`demo password: ${DEMO_PASSWORD}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await db.$disconnect()
  })
