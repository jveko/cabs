import { contract } from '@cabs/contract'
import { schema, type Db } from '@cabs/db'
import { implement } from '@orpc/server'
import { eq } from 'drizzle-orm'

import type { Context } from './context'

export const os = implement(contract).$context<Context>()

/** Resolves a sign-in identity to the user's UUID, or null when they have no profile yet. */
export async function findUserId(db: Db, authId: string): Promise<string | null> {
  const row = await db.query.users.findFirst({
    columns: { id: true },
    where: eq(schema.users.authId, authId),
  })
  return row?.id ?? null
}

/** Requires a signed-in caller, profile or not. Only `me.saveProfile` uses it. */
export const signedIn = os.use(({ context, next, errors }) => {
  if (!context.authId) throw errors.UNAUTHORIZED()
  return next({ context: { authId: context.authId } })
})

/** Requires a signed-in caller with a profile; adds their `userId`. */
export const authed = os.use(async ({ context, next, errors }) => {
  if (!context.authId) throw errors.UNAUTHORIZED()
  const userId = await findUserId(context.db, context.authId)
  if (!userId) throw errors.PROFILE_INCOMPLETE()
  return next({ context: { authId: context.authId, userId } })
})

/** For public reads: adds the caller's `userId` when they have a profile, otherwise null. */
export const withViewer = os.use(async ({ context, next }) =>
  next({
    context: { userId: context.authId ? await findUserId(context.db, context.authId) : null },
  }),
)
