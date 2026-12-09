import { SignUp } from '@clerk/tanstack-react-start'
import { Link, createFileRoute } from '@tanstack/react-router'

/** Splat route so Clerk can route its own steps (`/sign-up/verify-email-address`, …). */
export const Route = createFileRoute('/sign-up/$')({
  component: SignUpPage,
})

const CLERK_PUBLISHABLE_KEY: string | undefined = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

function SignUpPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-14">
      {CLERK_PUBLISHABLE_KEY ? <SignUp /> : <NotConfigured />}
    </main>
  )
}

function NotConfigured() {
  return (
    <div className="w-full rounded-2xl border border-[var(--line)] bg-[var(--chip-bg)] p-6 text-center">
      <h1 className="text-lg font-semibold text-[var(--sea-ink)]">Sign up is not set up yet</h1>
      <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">
        Cabs is running on the dev identity because the Clerk keys are missing locally.
      </p>
      <Link
        to="/"
        className="mt-4 inline-block text-sm font-semibold text-[var(--sea-ink)] underline"
      >
        Back to activities
      </Link>
    </div>
  )
}
