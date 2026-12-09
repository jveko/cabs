import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/tanstack-react-start'
import { useQuery } from '@tanstack/react-query'

import { orpc } from '#/orpc/client'

/** Set in `apps/web/.env`. Without it Clerk is not mounted and the dev identity is shown instead. */
const CLERK_PUBLISHABLE_KEY: string | undefined = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

/**
 * Owned by FE-B. Signed out: sign in / sign up. Signed in: the Clerk user menu.
 * Without Clerk keys the dev identity stays visible (`current-user`), so the demo needs no keys.
 */
export default function AuthButtons() {
  if (CLERK_PUBLISHABLE_KEY) return <ClerkAuthButtons />
  return <DevIdentity />
}

function ClerkAuthButtons() {
  return (
    <div className="flex items-center gap-2 text-sm font-semibold">
      <Show when="signed-out">
        <SignInButton mode="redirect">Sign in</SignInButton>
        <SignUpButton mode="redirect">Sign up</SignUpButton>
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </div>
  )
}

/** Switch dev user from the browser console: document.cookie = 'dev_user=u_bima; path=/' */
function DevIdentity() {
  const { data: me } = useQuery(orpc.me.get.queryOptions({ retry: false }))

  return (
    <span className="text-sm text-[var(--sea-ink-soft)]" data-testid="current-user">
      {me ? me.name : 'Guest'}
    </span>
  )
}
