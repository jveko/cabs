import { CATEGORIES, type Activity, type ActivityDetail, type User } from '@cabs/contract'

import { authed, os } from './base'
import { deriveStatus } from './mappers'

/**
 * In-memory implementation of the full contract, so frontend work is not blocked
 * on the D1 implementation. Enable with `API_MOCK=1` in apps/web/.dev.vars.
 * State lives in the Worker isolate and resets when the dev server restarts.
 */

interface MockActivity extends Omit<Activity, 'participantCount' | 'status' | 'host'> {
  hostId: string
  stored: 'open' | 'cancelled'
  participants: { userId: string; joinedAt: Date }[]
}

const day = 24 * 60 * 60 * 1000
const inDays = (n: number) => new Date(Date.now() + n * day)

const users = new Map<string, User>(
  [
    { id: 'u_alice', name: 'Alice', avatarUrl: null },
    { id: 'u_bima', name: 'Bima', avatarUrl: null },
    { id: 'u_citra', name: 'Citra', avatarUrl: null },
    { id: 'u_dewa', name: 'Dewa', avatarUrl: null },
  ].map((u) => [u.id, u]),
)

const store = new Map<string, MockActivity>(
  (
    [
      [
        'a_run',
        'u_alice',
        'Sunday morning 10k',
        'running',
        'GBK Senayan',
        3,
        8,
        ['u_bima', 'u_citra'],
      ],
      ['a_hike', 'u_bima', 'Gunung Gede day hike', 'hiking', 'Cibodas trailhead', 10, 6, []],
      [
        'a_gig',
        'u_citra',
        'Indie night at the park',
        'concert',
        'Taman Ismail Marzuki',
        5,
        3,
        ['u_alice', 'u_dewa'],
      ],
      ['a_futsal', 'u_dewa', 'Futsal 5v5', 'football', 'Futsal Arena Kemang', 1, 10, ['u_alice']],
    ] as const
  ).map(([id, hostId, title, category, locationName, days, capacity, joined]) => [
    id,
    {
      id,
      hostId,
      title,
      description: '',
      category,
      locationName,
      startsAt: inDays(days),
      endsAt: null,
      capacity,
      createdAt: new Date(),
      stored: 'open',
      participants: joined.map((userId) => ({ userId, joinedAt: new Date() })),
    },
  ]),
)

/**
 * The mock only knows the seeded users. Anyone else (a Clerk session, a dev
 * identity) is provisioned on first sight so writes do not come back with a
 * missing host or participant.
 */
function person(id: string): User {
  const known = users.get(id)
  if (known) return known

  const created: User = { id, name: 'New member', avatarUrl: null }
  users.set(id, created)
  return created
}

function toActivity(a: MockActivity): Activity {
  const { hostId, stored, participants, ...rest } = a
  const participantCount = participants.length + 1
  return {
    ...rest,
    participantCount,
    status: deriveStatus(
      { status: stored, startsAt: a.startsAt, capacity: a.capacity },
      participantCount,
    ),
    host: person(hostId),
  }
}

function toDetail(a: MockActivity, viewerId: string | null): ActivityDetail {
  return {
    ...toActivity(a),
    participants: a.participants.map((p) => ({ user: person(p.userId), joinedAt: p.joinedAt })),
    viewerIsHost: a.hostId === viewerId,
    viewerHasJoined: a.participants.some((p) => p.userId === viewerId),
  }
}

export const mockRouter = os.router({
  categories: {
    list: os.categories.list.handler(() => [...CATEGORIES]),
  },
  activities: {
    list: os.activities.list.handler(({ input }) => {
      const from = input.from ?? new Date()
      const q = input.q?.toLowerCase()
      const all = [...store.values()]
        .filter((a) => a.stored !== 'cancelled' && a.startsAt >= from)
        .filter((a) => !input.category || a.category === input.category)
        .filter((a) => !q || `${a.title} ${a.description}`.toLowerCase().includes(q))
        .map(toActivity)
        .filter((a) => input.includeFull || a.status !== 'full')
        .toSorted((x, y) => x.startsAt.getTime() - y.startsAt.getTime() || x.id.localeCompare(y.id))
      const start = input.cursor ? Number(input.cursor) : 0
      const end = start + input.limit
      return { items: all.slice(start, end), nextCursor: end < all.length ? String(end) : null }
    }),
    get: os.activities.get.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      return toDetail(a, context.userId)
    }),
    create: authed.activities.create.handler(({ input, context }) => {
      const a: MockActivity = {
        ...input,
        id: crypto.randomUUID(),
        hostId: context.userId,
        createdAt: new Date(),
        stored: 'open',
        participants: [],
      }
      store.set(a.id, a)
      return toActivity(a)
    }),
    update: authed.activities.update.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      if (a.hostId !== context.userId) throw errors.FORBIDDEN()
      if (a.stored === 'cancelled') throw errors.ACTIVITY_CLOSED()
      const { id: _id, ...patch } = input
      Object.assign(a, Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)))
      return toActivity(a)
    }),
    cancel: authed.activities.cancel.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      if (a.hostId !== context.userId) throw errors.FORBIDDEN()
      if (a.stored === 'cancelled') throw errors.ACTIVITY_CLOSED()
      a.stored = 'cancelled'
      return toActivity(a)
    }),
    join: authed.activities.join.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      const status = toActivity(a).status
      if (a.hostId === context.userId) throw errors.HOST_CANNOT_JOIN()
      if (status === 'cancelled' || status === 'past') throw errors.ACTIVITY_CLOSED()
      if (a.participants.some((p) => p.userId === context.userId)) throw errors.ALREADY_JOINED()
      if (status === 'full') throw errors.ACTIVITY_FULL()
      a.participants.push({ userId: context.userId, joinedAt: new Date() })
      return toDetail(a, context.userId)
    }),
    leave: authed.activities.leave.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      const status = toActivity(a).status
      if (status === 'cancelled' || status === 'past') throw errors.ACTIVITY_CLOSED()
      if (!a.participants.some((p) => p.userId === context.userId)) throw errors.NOT_JOINED()
      a.participants = a.participants.filter((p) => p.userId !== context.userId)
      return toDetail(a, context.userId)
    }),
  },
  me: {
    get: authed.me.get.handler(({ context }) => person(context.userId)),
    activities: authed.me.activities.handler(({ input, context }) =>
      [...store.values()]
        .filter((a) =>
          input.role === 'hosting'
            ? a.hostId === context.userId
            : a.participants.some((p) => p.userId === context.userId),
        )
        .map(toActivity),
    ),
  },
})
