import { createContext, mockRouter, router } from '@cabs/api'
import { env } from 'cloudflare:workers'

import { resolveUserId } from './identity'

/** Server-only: picks the D1 router or the in-memory mock (API_MOCK=1). */
export const apiRouter = String(env.API_MOCK) === '1' ? mockRouter : router

export async function createRequestContext(headers: Headers) {
  // Clerk (or the dev identity) is resolved and synced to D1 before the API runs.
  const userId = await resolveUserId(headers)
  return {
    ...createContext({
      d1: env.DB,
      headers,
      allowDevIdentity: env.DEV_AUTH === '1',
      defaultUserId: env.DEV_DEFAULT_USER || null,
    }),
    userId,
  }
}
