/** Shown on /sign-in and /sign-up when the build has no Clerk publishable key. */
export function ClerkNotConfigured({ title }: { title: string }) {
  return (
    <div className="space-y-2">
      <h1 className="display-title m-0 text-2xl font-bold text-[var(--sea-ink)]">{title}</h1>
      <p className="m-0 text-sm text-[var(--sea-ink-soft)]">
        Clerk isn&apos;t configured in this environment yet. Add{' '}
        <code>VITE_CLERK_PUBLISHABLE_KEY</code> to <code>apps/web/.env.local</code> and{' '}
        <code>CLERK_PUBLISHABLE_KEY</code> + <code>CLERK_SECRET_KEY</code> to{' '}
        <code>apps/web/.dev.vars</code> to enable sign-in.
      </p>
    </div>
  )
}
