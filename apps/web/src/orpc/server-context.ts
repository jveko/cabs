import { createContext, mockRouter, router } from '@cabs/api'
import { env } from 'cloudflare:workers'

/** Server-only: picks the D1 router or the in-memory mock (API_MOCK=1). */
export const apiRouter = env.API_MOCK === '1' ? mockRouter : router

export function createRequestContext(headers: Headers) {
  return createContext({
    d1: env.DB,
    headers,
    allowDevIdentity: env.DEV_AUTH === '1',
    defaultUserId: env.DEV_DEFAULT_USER || null,
  })
}
