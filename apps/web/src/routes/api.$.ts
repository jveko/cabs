import { ActivityDetailSchema, ActivitySchema, CategorySchema, UserSchema } from '@cabs/contract'
import { SmartCoercionPlugin } from '@orpc/json-schema'
import { OpenAPIHandler } from '@orpc/openapi/fetch'
import { OpenAPIReferencePlugin } from '@orpc/openapi/plugins'
import { onError } from '@orpc/server'
import { ZodToJsonSchemaConverter } from '@orpc/zod/zod4'
import { createFileRoute } from '@tanstack/react-router'

import { apiRouter, createRequestContext } from '#/orpc/server-context'

/** REST + OpenAPI view of the same router. Interactive docs at /api. */
const handler = new OpenAPIHandler(apiRouter, {
  interceptors: [onError((error) => console.error(error))],
  plugins: [
    new SmartCoercionPlugin({ schemaConverters: [new ZodToJsonSchemaConverter()] }),
    new OpenAPIReferencePlugin({
      schemaConverters: [new ZodToJsonSchemaConverter()],
      specGenerateOptions: {
        info: { title: 'Cabs API', version: '0.1.0' },
        commonSchemas: {
          Activity: { schema: ActivitySchema },
          ActivityDetail: { schema: ActivityDetailSchema },
          Category: { schema: CategorySchema },
          User: { schema: UserSchema },
          UndefinedError: { error: 'UndefinedError' },
        },
      },
    }),
  ],
})

async function handle({ request }: { request: Request }) {
  const { response } = await handler.handle(request, {
    prefix: '/api',
    context: await createRequestContext(request.headers),
  })
  return response ?? new Response('Not Found', { status: 404 })
}

export const Route = createFileRoute('/api/$')({
  server: {
    handlers: {
      HEAD: handle,
      GET: handle,
      POST: handle,
      PUT: handle,
      PATCH: handle,
      DELETE: handle,
    },
  },
})
