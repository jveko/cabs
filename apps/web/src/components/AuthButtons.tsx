import { useQuery } from '@tanstack/react-query'

import { orpc } from '#/orpc/client'

/**
 * Owned by FE-B. Shows the dev identity until Clerk replaces it with
 * <Show when="signed-in"><UserButton /></Show> / <SignInButton />.
 * Switch dev user from the browser console: document.cookie = 'dev_user=u_bima; path=/'
 */
export default function AuthButtons() {
  const { data: me } = useQuery(orpc.me.get.queryOptions({ retry: false }))

  return (
    <span className="text-sm text-[var(--sea-ink-soft)]" data-testid="current-user">
      {me ? me.name : 'Guest'}
    </span>
  )
}
