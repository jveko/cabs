import type { Router } from '@cabs/api'
import { createORPCClient } from '@orpc/client'
import { RPCLink } from '@orpc/client/fetch'
import { createRouterClient, type RouterClient } from '@orpc/server'
import { createTanstackQueryUtils } from '@orpc/tanstack-query'
import { createIsomorphicFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'

import { apiRouter, createRequestContext } from './server-context'

const getORPCClient = createIsomorphicFn()
  // During SSR, call procedures in-process instead of over HTTP.
  .server((): RouterClient<Router> =>
    createRouterClient(apiRouter, {
      context: () => createRequestContext(new Headers(getRequestHeaders())),
    }),
  )
  .client((): RouterClient<Router> => {
    // The Capacitor build has no same-origin API, so it targets the Worker via VITE_API_URL.
    const origin = import.meta.env.VITE_API_URL ?? window.location.origin
    const link = new RPCLink({ url: `${origin}/api/rpc` })
    return createORPCClient(link)
  })

export const client: RouterClient<Router> = getORPCClient()

export const orpc = createTanstackQueryUtils(client)
