import { clerkMiddleware } from '@clerk/tanstack-react-start/server'
import { createCsrfMiddleware, createStart } from '@tanstack/react-start'

import { isClerkServerEnabled } from './lib/clerk-server'

/** Start drops its default CSRF middleware once this file exists, so register it again. */
const csrfMiddleware = createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === 'serverFn' })

/** Unconfigured Clerk throws on every request, so only mount it when keys are set. */
const requestMiddleware = [csrfMiddleware, ...(isClerkServerEnabled() ? [clerkMiddleware()] : [])]

export const startInstance = createStart(() => ({ requestMiddleware }))
