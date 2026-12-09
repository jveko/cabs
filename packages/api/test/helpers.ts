import { schema } from '@cabs/db'
import { createRouterClient } from '@orpc/server'
import { env } from 'cloudflare:workers'

import { createContext } from '../src/context'
import { router } from '../src/router'

const day = 24 * 60 * 60 * 1000
export const inDays = (n: number) => new Date(Date.now() + n * day)

/** Typed client for the D1 router, acting as `userId` (null = anonymous). */
export function clientAs(userId: string | null) {
  const headers = new Headers(userId ? { 'x-dev-user-id': userId } : {})
  return createRouterClient(router, {
    context: () => createContext({ d1: env.DB, headers, allowDevIdentity: true }),
  })
}

export function db() {
  return createContext({ d1: env.DB, headers: new Headers() }).db
}

/** D1 storage is isolated per test file, not per test, so reset between tests. */
export async function resetDb() {
  const d = db()
  await d.delete(schema.participants)
  await d.delete(schema.activities)
  await d.delete(schema.users)
}

export async function seedUsers(...ids: string[]) {
  await db()
    .insert(schema.users)
    .values(ids.map((id) => ({ id, name: id })))
}

export async function seedActivity(
  values: Partial<typeof schema.activities.$inferInsert> & { id: string; hostId: string },
  joinedBy: string[] = [],
) {
  await db()
    .insert(schema.activities)
    .values({
      title: `Activity ${values.id}`,
      category: 'running',
      locationName: 'Somewhere',
      startsAt: inDays(1),
      capacity: 4,
      ...values,
    })
  if (joinedBy.length) {
    await db()
      .insert(schema.participants)
      .values(joinedBy.map((userId) => ({ activityId: values.id, userId })))
  }
}
