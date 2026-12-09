import { createContext, mockRouter, router } from '@cabs/api'
import { env } from 'cloudflare:workers'

import { resolveIdentity } from './identity'

/** Server-only: picks the D1 router or the in-memory mock (API_MOCK=1). */
export const apiRouter = env.API_MOCK === '1' ? mockRouter : router

export async function createRequestContext(headers: Headers) {
  const identity = await resolveIdentity()
  return createContext({
    d1: env.DB,
    // A Clerk session is authoritative; the api package only knows the dev identity.
    headers: identity.allowDevIdentity ? headers : new Headers(),
    defaultUserId: identity.userId ?? (env.DEV_DEFAULT_USER || null),
  })
}
