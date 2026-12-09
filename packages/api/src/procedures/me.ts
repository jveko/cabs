import { schema } from '@cabs/db'
import { ORPCError } from '@orpc/server'
import { eq } from 'drizzle-orm'

import { authed, signedIn } from '../base'
import { toMe } from '../mappers'

export const me = {
  get: authed.me.get.handler(async ({ context, errors }) => {
    const user = await context.db.query.users.findFirst({
      where: eq(schema.users.id, context.userId),
    })
    if (!user) throw errors.PROFILE_INCOMPLETE()
    return toMe(user)
  }),

  // TODO(backend): implement the procedures below against D1.
  saveProfile: signedIn.me.saveProfile.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
  activities: authed.me.activities.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
  requests: authed.me.requests.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
}
