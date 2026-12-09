/**
 * Clerk's public config, inlined at build time from `VITE_CLERK_PUBLISHABLE_KEY`.
 * Clerk is optional: with no key the app boots on the dev identity and every
 * Clerk surface renders a friendly fallback instead.
 */
export const clerkPublishableKey: string | undefined =
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || undefined

export const isClerkConfigured = clerkPublishableKey !== undefined
