import { SignIn } from '@clerk/tanstack-react-start'
import { createFileRoute } from '@tanstack/react-router'

import { ClerkNotConfigured } from '#/components/ClerkNotConfigured'
import { isClerkConfigured } from '#/lib/clerk-config'

export const Route = createFileRoute('/sign-in/$')({
  component: SignInPage,
})

function SignInPage() {
  return (
    <main className="page-wrap flex min-h-[70vh] items-center justify-center px-4 py-14">
      <div className="island-shell w-full max-w-md rounded-3xl p-6 sm:p-8">
        {isClerkConfigured ? <SignIn /> : <ClerkNotConfigured title="Sign in" />}
      </div>
    </main>
  )
}
