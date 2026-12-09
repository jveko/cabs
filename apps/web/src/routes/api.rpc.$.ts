import { onError } from '@orpc/server'
import { RPCHandler } from '@orpc/server/fetch'
import { CORSPlugin } from '@orpc/server/plugins'
import { createFileRoute } from '@tanstack/react-router'

import { apiRouter, createRequestContext } from '#/orpc/server-context'

/** Origins of the Capacitor app (apps/mobile): iOS and Android default schemes. */
const MOBILE_ORIGINS = ['capacitor://localhost', 'https://localhost']

const handler = new RPCHandler(apiRouter, {
  interceptors: [onError((error) => console.error(error))],
  plugins: [
    new CORSPlugin({ origin: (origin) => (MOBILE_ORIGINS.includes(origin) ? origin : null) }),
  ],
})

async function handle({ request }: { request: Request }) {
  const { response } = await handler.handle(request, {
    prefix: '/api/rpc',
    context: createRequestContext(request.headers),
  })
  return response ?? new Response('Not Found', { status: 404 })
}

export const Route = createFileRoute('/api/rpc/$')({
  server: {
    handlers: {
      // CORS preflight from the Capacitor app.
      OPTIONS: handle,
      HEAD: handle,
      GET: handle,
      POST: handle,
      PUT: handle,
      PATCH: handle,
      DELETE: handle,
    },
  },
})
