import { isDefinedError, safe } from '@orpc/client'
import { beforeEach, describe, expect, it } from 'vitest'

import { clientAs, resetDb, seedUsers } from './helpers'

beforeEach(resetDb)

describe('me.get', () => {
  it('returns the current user', async () => {
    await seedUsers('bob')
    expect(await clientAs('bob').me.get()).toEqual({ id: 'bob', name: 'bob', avatarUrl: null })
  })

  it('rejects anonymous callers with UNAUTHORIZED', async () => {
    const [error] = await safe(clientAs(null).me.get())
    expect(isDefinedError(error) && error.code).toBe('UNAUTHORIZED')
  })
})
