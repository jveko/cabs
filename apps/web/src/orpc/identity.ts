import { auth, clerkClient } from '@clerk/tanstack-react-start/server'
import { env } from 'cloudflare:workers'

/** Who the current request is, once Clerk and the dev identity have had their say. */
export interface RequestIdentity {
  /** Clerk `user_…` id when the request carries a session. */
  userId: string | null
  /** False once Clerk owns the request, so a dev header or cookie cannot override it. */
  allowDevIdentity: boolean
}

/** Clerk owns identity only when its secret key is configured; without keys the dev identity stays. */
export function isClerkConfigured(): boolean {
  return typeof process !== 'undefined' && Boolean(process.env.CLERK_SECRET_KEY)
}

/**
 * Clerk first, dev identity second: `x-dev-user-id` > `dev_user` > `DEV_DEFAULT_USER`.
 * A signed-in Clerk user always wins over the dev fallback.
 */
export async function resolveIdentity(): Promise<RequestIdentity> {
  if (!isClerkConfigured()) return { userId: null, allowDevIdentity: true }

  const { userId, sessionClaims } = await auth()
  if (!userId) {
    // Production leaves DEV_DEFAULT_USER empty, so the dev header/cookie stays local-only.
    return { userId: null, allowDevIdentity: Boolean(env.DEV_DEFAULT_USER) }
  }

  await syncUser(userId, sessionClaims)
  return { userId, allowDevIdentity: false }
}

interface Profile {
  name: string
  avatarUrl: string | null
}

interface ClerkProfile {
  name: string | null
  email: string | null
  avatarUrl: string | null
}

/**
 * A Clerk user has no row in D1 yet, and `me.get` throws UNAUTHORIZED without one, so create it on
 * first sight. `ON CONFLICT DO NOTHING` keeps concurrent requests safe.
 */
async function syncUser(userId: string, sessionClaims: unknown): Promise<void> {
  try {
    const existing = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(userId).first()
    if (existing) return

    const profile = await resolveProfile(userId, sessionClaims)
    await env.DB.prepare(
      'INSERT INTO users (id, name, avatar_url) VALUES (?, ?, ?) ON CONFLICT(id) DO NOTHING',
    )
      .bind(userId, profile.name, profile.avatarUrl)
      .run()
  } catch (error) {
    // Browsing keeps working when the sync fails; `me.get` then reports the missing row instead.
    console.error('[auth] could not sync the Clerk user into D1', error)
  }
}

async function resolveProfile(userId: string, sessionClaims: unknown): Promise<Profile> {
  const claimName = readClaim(sessionClaims, 'name')
  const claimAvatar = readClaim(sessionClaims, 'image_url') ?? readClaim(sessionClaims, 'picture')
  if (claimName) return { name: claimName, avatarUrl: claimAvatar }

  // Session claims are thin by default, so the Backend API fills in the first sight of a user.
  const clerkUser = await fetchClerkUser(userId)
  return {
    name:
      clerkUser?.name ??
      nameFromEmail(readClaim(sessionClaims, 'email') ?? clerkUser?.email ?? null) ??
      'New member',
    avatarUrl: claimAvatar ?? clerkUser?.avatarUrl ?? null,
  }
}

async function fetchClerkUser(userId: string): Promise<ClerkProfile | null> {
  try {
    const user = await clerkClient().users.getUser(userId)
    const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username
    return {
      name: name || null,
      email: user.primaryEmailAddress?.emailAddress ?? null,
      avatarUrl: user.imageUrl || null,
    }
  } catch (error) {
    console.error('[auth] could not read the Clerk profile', error)
    return null
  }
}

function readClaim(claims: unknown, key: string): string | null {
  if (!claims || typeof claims !== 'object') return null
  const value = (claims as Record<string, unknown>)[key]
  return typeof value === 'string' && value.trim() !== '' ? value : null
}

function nameFromEmail(email: string | null): string | null {
  const localPart = email?.split('@')[0]?.trim()
  return localPart || null
}
