import { auth } from '@clerk/tanstack-react-start/server'
import { redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

import { isClerkServerEnabled } from '#/lib/clerk-server'

/** Clerk's session for this request. `clerkEnabled` is false when Clerk has no keys. */
export const fetchAuthState = createServerFn({ method: 'GET' }).handler(async () => {
  if (!isClerkServerEnabled()) return { clerkEnabled: false, userId: null }

  const { userId } = await auth()
  return { clerkEnabled: true, userId }
})

/**
 * Route guard for `beforeLoad`. Signed-out visitors are sent to /sign-in only
 * when Clerk is configured, so the dev identity keeps these routes open.
 */
export async function requireSignedIn() {
  const { clerkEnabled, userId } = await fetchAuthState()
  if (clerkEnabled && !userId) throw redirect({ href: '/sign-in' })
}
