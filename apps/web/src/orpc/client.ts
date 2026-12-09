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
    const link = new RPCLink({ url: `${window.location.origin}/api/rpc` })
    return createORPCClient(link)
  })

export const client: RouterClient<Router> = getORPCClient()

export const orpc = createTanstackQueryUtils(client)
