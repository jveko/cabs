import { schema } from '@cabs/db'
import { ORPCError } from '@orpc/server'
import { eq } from 'drizzle-orm'

import { authed } from '../base'
import { toUser } from '../mappers'

export const me = authed.me.router({
  get: authed.me.get.handler(async ({ context, errors }) => {
    const user = await context.db.query.users.findFirst({
      where: eq(schema.users.id, context.userId),
    })
    if (!user) throw errors.UNAUTHORIZED()
    return toUser(user)
  }),

  // TODO(backend): list activities the viewer hosts or joined.
  activities: authed.me.activities.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
})
