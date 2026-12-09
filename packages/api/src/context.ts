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
  /** Fallback user when no dev identity is sent. Leave unset to require one. */
  defaultUserId?: string | null
}

/**
 * Dev-only identity: reads `x-dev-user-id` or the `dev_user` cookie.
 * Replace with real auth (e.g. Better Auth) before shipping.
 */
export function createContext({
  d1,
  headers,
  defaultUserId = null,
}: CreateContextOptions): Context {
  return {
    db: createDb(d1),
    userId: headers.get(DEV_USER_HEADER) ?? readCookie(headers, DEV_USER_COOKIE) ?? defaultUserId,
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
