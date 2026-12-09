import { createDb, type Db } from '@cabs/db'

export interface Context {
  db: Db
  /** Authenticated user id, or null for anonymous requests. */
  userId: string | null
}

export const DEV_USER_COOKIE = 'dev_user'
export const DEV_USER_HEADER = 'x-dev-user-id'

interface CreateContextOptions {
  d1: D1Database
  headers: Headers
  /**
   * Trust the dev identity (`x-dev-user-id` header, `dev_user` cookie, `defaultUserId`).
   * Must be false in production: any client can send these values.
   */
  allowDevIdentity?: boolean
  /** Fallback user when no dev identity is sent. Only used when `allowDevIdentity` is true. */
  defaultUserId?: string | null
}

/**
 * Dev-only identity: reads `x-dev-user-id` or the `dev_user` cookie when `allowDevIdentity`
 * is set; otherwise every request is anonymous. Replace with Clerk (see docs/HACKATHON.md).
 */
export function createContext({
  d1,
  headers,
  allowDevIdentity = false,
  defaultUserId = null,
}: CreateContextOptions): Context {
  return {
    db: createDb(d1),
    userId: allowDevIdentity
      ? (headers.get(DEV_USER_HEADER) ?? readCookie(headers, DEV_USER_COOKIE) ?? defaultUserId)
      : null,
  }
}

function readCookie(headers: Headers, name: string): string | null {
  const cookie = headers.get('cookie')
  if (!cookie) return null
  for (const part of cookie.split(';')) {
    const [key, ...value] = part.trim().split('=')
    if (key === name) return decodeURIComponent(value.join('='))
  }
  return null
}
