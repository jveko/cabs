import { ORPCError } from '@orpc/server'

import { authed } from '../base'

export const users = {
  // TODO(backend): return the public profile from D1.
  get: authed.users.get.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
}
