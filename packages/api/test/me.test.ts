import { isDefinedError, safe } from '@orpc/client'
import { createRouterClient } from '@orpc/server'
import { env } from 'cloudflare:workers'
import { beforeEach, describe, expect, it } from 'vitest'

import { createContext } from '../src/context'
import { router } from '../src/router'
import { clientAs, resetDb, seedUsers } from './helpers'

beforeEach(resetDb)

describe('me.get', () => {
  it('returns the current user', async () => {
    await seedUsers('bob')
    expect(await clientAs('bob').me.get()).toEqual({
      id: 'bob',
      name: 'bob',
      avatarEmoji: '🙂',
      avatarUrl: null,
      gender: 'male',
      birthPlace: 'Test',
      birthDate: new Date('1990-01-01'),
      bio: '',
      interests: ['running'],
    })
  })

  it('rejects anonymous callers with UNAUTHORIZED', async () => {
    const [error] = await safe(clientAs(null).me.get())
    expect(isDefinedError(error) && error.code).toBe('UNAUTHORIZED')
  })
})

describe('dev identity', () => {
  it('is ignored unless allowDevIdentity is set', async () => {
    await seedUsers('bob')
    const headers = new Headers({ 'x-dev-user-id': 'bob', cookie: 'dev_user=bob' })
    const client = createRouterClient(router, {
      context: () => createContext({ d1: env.DB, headers, defaultUserId: 'bob' }),
    })

    const [error] = await safe(client.me.get())
    expect(isDefinedError(error) && error.code).toBe('UNAUTHORIZED')
  })
})
