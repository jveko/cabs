import { isDefinedError, safe } from '@orpc/client'
import { beforeEach, describe, expect, it } from 'vitest'

import { clientAs, inDays, resetDb, seedActivity, seedUsers } from './helpers'

beforeEach(async () => {
  await resetDb()
  await seedUsers('host', 'bob', 'carol')
})

describe('activities.list', () => {
  it('returns upcoming activities ordered by start, excluding past and cancelled', async () => {
    await seedActivity({ id: 'later', hostId: 'host', startsAt: inDays(5) })
    await seedActivity({ id: 'sooner', hostId: 'host', startsAt: inDays(1) })
    await seedActivity({ id: 'past', hostId: 'host', startsAt: inDays(-1) })
    await seedActivity({ id: 'cancelled', hostId: 'host', status: 'cancelled' })

    const page = await clientAs(null).activities.list({})

    expect(page.items.map((a) => a.id)).toEqual(['sooner', 'later'])
    expect(page.nextCursor).toBeNull()
  })

  it('counts the host as a participant and derives `full`', async () => {
    await seedActivity({ id: 'a', hostId: 'host', capacity: 3 }, ['bob', 'carol'])

    const [activity] = (await clientAs(null).activities.list({})).items

    expect(activity).toMatchObject({ participantCount: 3, status: 'full' })
  })

  it('filters by category and hides full activities on request', async () => {
    await seedActivity({ id: 'run', hostId: 'host', category: 'running', capacity: 2 }, ['bob'])
    await seedActivity({ id: 'hike', hostId: 'host', category: 'hiking' })

    const client = clientAs(null)
    expect((await client.activities.list({ category: 'hiking' })).items.map((a) => a.id)).toEqual([
      'hike',
    ])
    expect((await client.activities.list({ includeFull: false })).items.map((a) => a.id)).toEqual([
      'hike',
    ])
  })

  it('paginates with a cursor', async () => {
    for (const n of [1, 2, 3])
      await seedActivity({ id: `a${n}`, hostId: 'host', startsAt: inDays(n) })

    const client = clientAs(null)
    const first = await client.activities.list({ limit: 2 })
    const second = await client.activities.list({ limit: 2, cursor: first.nextCursor! })

    expect(first.items.map((a) => a.id)).toEqual(['a1', 'a2'])
    expect(second.items.map((a) => a.id)).toEqual(['a3'])
    expect(second.nextCursor).toBeNull()
  })
})

describe('activities.get', () => {
  it('returns participants and viewer flags', async () => {
    await seedActivity({ id: 'a', hostId: 'host' }, ['bob'])

    const asBob = await clientAs('bob').activities.get({ id: 'a' })
    const asHost = await clientAs('host').activities.get({ id: 'a' })

    expect(asBob.participants.map((p) => p.user.id)).toEqual(['bob'])
    expect(asBob).toMatchObject({ viewerHasJoined: true, viewerIsHost: false })
    expect(asHost).toMatchObject({ viewerHasJoined: false, viewerIsHost: true })
  })

  it('throws a typed NOT_FOUND', async () => {
    const [error] = await safe(clientAs(null).activities.get({ id: 'missing' }))

    expect(isDefinedError(error) && error.code).toBe('NOT_FOUND')
  })
})

// QA: turn these into real tests as the backend lands each procedure.
describe('activities writes (pending backend)', () => {
  it.todo('create: requires auth (UNAUTHORIZED) and returns the created activity')
  it.todo('update: only the host can edit (FORBIDDEN)')
  it.todo('cancel: cancelled activities disappear from list and reject join (ACTIVITY_CLOSED)')
  it.todo(
    'join: rejects host (HOST_CANNOT_JOIN), duplicates (ALREADY_JOINED), full (ACTIVITY_FULL)',
  )
  it.todo('join: two concurrent joins for the last seat only admit one')
  it.todo('leave: rejects users who have not joined (NOT_JOINED)')
})
