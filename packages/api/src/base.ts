import { contract } from '@cabs/contract'
import { implement } from '@orpc/server'

import type { Context } from './context'

export const os = implement(contract).$context<Context>()

/** Requires `context.userId`; narrows it to `string` for downstream handlers. */
export const authed = os.use(({ context, next, errors }) => {
  if (!context.userId) throw errors.UNAUTHORIZED()
  return next({ context: { userId: context.userId } })
})
