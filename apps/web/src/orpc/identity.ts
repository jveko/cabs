import { DEV_USER_COOKIE, DEV_USER_HEADER } from '@cabs/api'
import { auth, clerkClient } from '@clerk/tanstack-react-start/server'
import { env } from 'cloudflare:workers'

import { isClerkServerEnabled } from '#/lib/clerk-server'

/**
 * Server-only identity for the oRPC context, in order:
 * Clerk `userId` > `x-dev-user-id` header > `dev_user` cookie > `DEV_DEFAULT_USER`.
 *
 * Clerk users are mirrored into D1 on first sight so activities can reference
 * them; webhooks would replace this later.
 */
export async function resolveUserId(headers: Headers): Promise<string | null> {
  if (isClerkServerEnabled()) {
    try {
      const { userId } = await auth()
      if (userId) {
        // Mirroring is best-effort: a D1 hiccup must not take the whole API down.
        await syncUser(userId).catch((error) => console.error('clerk user sync failed', error))
        return userId
      }
    } catch (error) {
      console.error('clerk identity failed, falling back to the dev identity', error)
    }
  }

  // Dev identity is only trusted when DEV_AUTH=1; in production any client could send these.
  if (env.DEV_AUTH === '1') {
    const devUserId = headers.get(DEV_USER_HEADER) ?? readCookie(headers, DEV_USER_COOKIE)
    return devUserId ?? (env.DEV_DEFAULT_USER || null)
  }

  return null
}

/** Inserts the Clerk user once, then does nothing. */
async function syncUser(userId: string) {
  const existing = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(userId).first()
  if (existing) return

  const profile = await readProfile(userId)
  const name = profile.name || emailLocalPart(profile.email) || 'New member'

  await env.DB.prepare(
    'INSERT INTO users (id, name, avatar_url) VALUES (?, ?, ?) ON CONFLICT(id) DO NOTHING',
  )
    .bind(userId, name, profile.avatarUrl)
    .run()
}

/** One Backend API call, only for users we have not seen before. Never fatal. */
async function readProfile(userId: string) {
  try {
    const user = await clerkClient().users.getUser(userId)
    return {
      name: [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || '',
      email: user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress ?? '',
      avatarUrl: user.imageUrl || null,
    }
  } catch {
    return { name: '', email: '', avatarUrl: null }
  }
}

function emailLocalPart(email: string) {
  return email.split('@')[0] ?? ''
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
