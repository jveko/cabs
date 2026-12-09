import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/tanstack-react-start'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { isClerkConfigured } from '#/lib/clerk-config'
import { initials } from '#/lib/initials'
import { orpc } from '#/orpc/client'

const quiet =
  'rounded-pill px-2.5 py-2 text-[14px] font-[650] whitespace-nowrap text-body no-underline transition-colors hover:text-text sm:px-3'

const loud =
  'inline-flex min-h-11 items-center rounded-pill bg-primary px-4 text-[14px] font-[650] whitespace-nowrap text-primary-foreground no-underline transition duration-150 hover:brightness-[.92] active:scale-[.97]'

/**
 * Signed-in: Clerk's avatar menu (`current-user`). Signed-out: a quiet sign-in
 * link plus a loud sign-up pill. With no Clerk keys the dev identity shows
 * instead, so the app keeps working without keys.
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
          <UserButton
            appearance={{ elements: { userButtonAvatarBox: { width: 44, height: 44 } } }}
          />
        </span>
      </Show>
    </div>
  )
}

/** Dev identity, resolved by the API from the header, cookie or `DEV_DEFAULT_USER`. */
function DevIdentity() {
  const { data: me } = useQuery(orpc.me.get.queryOptions({ retry: false }))
  const name = me ? me.name : 'Guest'

  return (
    <Link
      to="/profile"
      aria-label={name}
      title={name}
      className="grid size-11 place-items-center rounded-full bg-lilac text-[13px] font-[750] text-text no-underline transition-colors hover:brightness-[.97]"
      data-testid="current-user"
    >
      {initials(name)}
    </Link>
  )
}
