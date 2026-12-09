import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/tanstack-react-start'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { isClerkConfigured } from '#/lib/clerk-config'
import { orpc } from '#/orpc/client'

const quiet =
  'rounded-pill px-3 py-2 text-[13px] font-semibold text-body no-underline transition-colors hover:bg-tint hover:text-text'

const loud =
  'inline-flex items-center rounded-pill bg-text px-4 py-[9px] text-[13px] font-bold text-surface no-underline transition-colors hover:bg-primary'

/**
 * Signed-in: Clerk's avatar menu (`current-user`). Signed-out: a quiet sign-in
 * link plus a loud join pill. With no Clerk keys the dev identity shows instead,
 * so the app keeps working without keys.
 */
export default function AuthButtons() {
  if (!isClerkConfigured) return <DevIdentity />

  return (
    <div className="flex items-center gap-1.5">
      <Show when="signed-out">
        <>
          <SignInButton>
            <button type="button" className={quiet}>
              Sign in
            </button>
          </SignInButton>
          <SignUpButton>
            <button type="button" className={loud}>
              Sign up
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
    <Link
      to="/profile"
      className="rounded-pill border border-line bg-surface px-3.5 py-2 text-[13px] font-semibold no-underline transition-colors hover:bg-tint"
      data-testid="current-user"
    >
      {me ? me.name : 'Guest'}
    </Link>
  )
}
