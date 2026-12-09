import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/tanstack-react-start'
import { useQuery } from '@tanstack/react-query'

import { isClerkConfigured } from '#/lib/clerk-config'
import { orpc } from '#/orpc/client'

/** Matches the pill links in the header. */
const pill =
  'inline-flex items-center gap-2 rounded-full border border-[var(--chip-line)] bg-[var(--chip-bg)] px-3 py-1.5 text-sm font-semibold text-[var(--sea-ink)] no-underline shadow-[0_8px_24px_rgba(30,90,72,0.08)]'

/**
 * Signed-in: Clerk's avatar menu (`current-user`). Signed-out: sign-in/sign-up pills.
 * With no Clerk keys it shows the dev identity instead, so the app still works.
 */
export default function AuthButtons() {
  if (!isClerkConfigured) return <DevIdentity />

  return (
    <div className="flex items-center gap-2">
      <Show when="signed-out">
        <>
          <SignInButton>
            <button type="button" className={pill}>
              Sign in
            </button>
          </SignInButton>
          <SignUpButton>
            <button type="button" className={pill}>
              Join
            </button>
          </SignUpButton>
        </>
      </Show>
      <Show when="signed-in">
        <span className="flex items-center" data-testid="current-user">
          <UserButton />
        </span>
      </Show>
    </div>
  )
}

/** Dev identity, resolved by the API from the header, cookie or `DEV_DEFAULT_USER`. */
function DevIdentity() {
  const { data: me } = useQuery(orpc.me.get.queryOptions({ retry: false }))

  return (
    <span className="text-sm text-[var(--sea-ink-soft)]" data-testid="current-user">
      {me ? me.name : 'Guest'}
    </span>
  )
}
