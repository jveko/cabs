import { clerkMiddleware } from '@clerk/tanstack-react-start/server'
import { createCsrfMiddleware, createStart } from '@tanstack/react-start'

/** Start drops its default CSRF middleware when this file exists, so it is added back here. */
const csrfMiddleware = createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === 'serverFn' })

/**
 * `clerkMiddleware()` throws on every request without a secret key, so it only runs when configured.
 * This file is part of the client bundle too, hence the `import.meta.env.SSR` guard.
 */
const clerkConfigured = import.meta.env.SSR && Boolean(process.env.CLERK_SECRET_KEY)

const requestMiddleware = clerkConfigured ? [csrfMiddleware, clerkMiddleware()] : [csrfMiddleware]

export const startInstance = createStart(() => ({ requestMiddleware }))
