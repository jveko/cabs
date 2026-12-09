import { isClerkConfigured } from './clerk-config'

/**
 * Server-only. Clerk's SDK needs the secret key, and it only reaches the Worker
 * through `apps/web/.dev.vars` (or a production secret) — `VITE_*` keys stay
 * client-side. Without it `auth()` and `clerkMiddleware()` throw, so every
 * server integration checks this first and degrades to the dev identity.
 */
export function isClerkServerEnabled() {
  return (
    isClerkConfigured && typeof process !== 'undefined' && Boolean(process.env.CLERK_SECRET_KEY)
  )
}
