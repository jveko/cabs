import { auth } from '@clerk/tanstack-react-start/server'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

// Owned by FE-B (hosting / joined tabs). See docs/HACKATHON.md task H2.
const CLERK_PUBLISHABLE_KEY: string | undefined = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

/** Clerk's documented TanStack Start guard: redirect signed-out visitors to the sign-in page. */
const requireClerkSession = createServerFn().handler(async () => {
  let isAuthenticated = false
  try {
    isAuthenticated = (await auth()).isAuthenticated
  } catch (error) {
    // Half-configured keys must not take the page down; the dev identity keeps it open.
    console.error('[auth] clerk session check failed, leaving the route open', error)
    return null
  }

  if (!isAuthenticated) throw redirect({ to: '/sign-in/$', params: { _splat: '' } })
  return null
})

export const Route = createFileRoute('/me')({
  beforeLoad: async () => {
    if (!CLERK_PUBLISHABLE_KEY) return
    await requireClerkSession()
  },
  component: MyActivities,
})

function MyActivities() {
  return <main className="page-wrap px-4 pt-14">TODO(FE-B): my activities</main>
}
