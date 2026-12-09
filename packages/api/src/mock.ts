import {
  ageOn,
  CATEGORIES,
  type Activity,
  type ActivityDetail,
  type JoinRequest,
  type JoinRequestStatus,
  type Me,
  type PublicProfile,
  type User,
} from '@cabs/contract'

import { os } from './base'
import { deriveStatus } from './mappers'

/**
 * In-memory implementation of the full contract, so frontend work is not blocked
 * on the D1 implementation. Enable with `API_MOCK=1` in apps/web/.dev.vars.
 * State lives in the Worker isolate and resets when the dev server restarts.
 * Users and requests mirror packages/db/seed.sql.
 */

interface MockUser extends Me {
  authId: string
}

interface MockActivity extends Omit<Activity, 'participantCount' | 'status' | 'host'> {
  hostId: string
  stored: 'open' | 'cancelled'
  participants: { userId: string; joinedAt: Date }[]
}

interface MockRequest {
  status: JoinRequestStatus
  message: string | null
  createdAt: Date
  decidedAt: Date | null
}

const day = 24 * 60 * 60 * 1000
const inDays = (n: number) => new Date(Date.now() + n * day)

const ALICE = '00000000-0000-4000-8000-00000000000a'
const BIMA = '00000000-0000-4000-8000-00000000000b'
const CITRA = '00000000-0000-4000-8000-00000000000c'
const DEWA = '00000000-0000-4000-8000-00000000000d'

const users = new Map<string, MockUser>(
  (
    [
      [
        ALICE,
        'u_alice',
        'Alice',
        '🏃',
        'female',
        'Jakarta',
        '1995-04-12',
        ['running', 'boardgames'],
      ],
      [BIMA, 'u_bima', 'Bima', '🥾', 'male', 'Bandung', '1993-09-30', ['hiking', 'camping']],
      [
        CITRA,
        'u_citra',
        'Citra',
        '🎸',
        'female',
        'Surabaya',
        '1997-01-05',
        ['concert', 'festival'],
      ],
      [DEWA, 'u_dewa', 'Dewa', '⚽', 'male', 'Denpasar', '1996-07-21', ['football', 'basketball']],
    ] as const
  ).map(([id, authId, name, avatarEmoji, gender, birthPlace, birthDate, interests]) => [
    id,
    {
      id,
      authId,
      name,
      avatarEmoji,
      avatarUrl: null,
      gender,
      birthPlace,
      birthDate: new Date(birthDate),
      bio: '',
      interests: [...interests],
    },
  ]),
)

const store = new Map<string, MockActivity>(
  (
    [
      ['a_run', ALICE, 'Sunday morning 10k', 'running', 'GBK Senayan', 3, 8, [BIMA, CITRA]],
      ['a_hike', BIMA, 'Gunung Gede day hike', 'hiking', 'Cibodas trailhead', 10, 6, []],
      [
        'a_gig',
        CITRA,
        'Indie night at the park',
        'concert',
        'Taman Ismail Marzuki',
        5,
        3,
        [ALICE, DEWA],
      ],
      ['a_futsal', DEWA, 'Futsal 5v5', 'football', 'Futsal Arena Kemang', 1, 10, [ALICE]],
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

/** Join requests keyed by `requestKey(activityId, userId)`. */
const requests = new Map<string, MockRequest>()
const requestKey = (activityId: string, userId: string) => `${activityId}:${userId}`

for (const a of store.values())
  for (const p of a.participants)
    requests.set(requestKey(a.id, p.userId), {
      status: 'approved',
      message: null,
      createdAt: p.joinedAt,
      decidedAt: p.joinedAt,
    })
requests.set(requestKey('a_run', DEWA), {
  status: 'pending',
  message: 'Boleh ikut?',
  createdAt: new Date(),
  decidedAt: null,
})

const findByAuthId = (authId: string) => [...users.values()].find((u) => u.authId === authId)

/** Same rules as `signedIn` / `authed` / `withViewer` in base.ts, over the in-memory users. */
const mockSignedIn = os.use(({ context, next, errors }) => {
  if (!context.authId) throw errors.UNAUTHORIZED()
  return next({ context: { authId: context.authId } })
})

const mockAuthed = os.use(({ context, next, errors }) => {
  if (!context.authId) throw errors.UNAUTHORIZED()
  const user = findByAuthId(context.authId)
  if (!user) throw errors.PROFILE_INCOMPLETE()
  return next({ context: { authId: context.authId, userId: user.id } })
})

const mockViewer = os.use(({ context, next }) =>
  next({ context: { userId: (context.authId && findByAuthId(context.authId)?.id) || null } }),
)

function toUser(u: MockUser): User {
  return { id: u.id, name: u.name, avatarEmoji: u.avatarEmoji, avatarUrl: u.avatarUrl }
}

function toMe({ authId: _authId, ...me }: MockUser): Me {
  return me
}

function toPublicProfile(u: MockUser): PublicProfile {
  return {
    ...toUser(u),
    gender: u.gender,
    age: ageOn(u.birthDate),
    bio: u.bio,
    interests: u.interests,
  }
}

const userById = (id: string) => users.get(id)!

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
    host: toUser(userById(hostId)),
  }
}

function toDetail(a: MockActivity, viewerId: string | null): ActivityDetail {
  const request = viewerId ? requests.get(requestKey(a.id, viewerId)) : undefined
  return {
    ...toActivity(a),
    participants: a.participants.map((p) => ({
      user: toUser(userById(p.userId)),
      joinedAt: p.joinedAt,
    })),
    viewerIsHost: a.hostId === viewerId,
    viewerHasJoined: a.participants.some((p) => p.userId === viewerId),
    viewerRequest: request ? { status: request.status, createdAt: request.createdAt } : null,
  }
}

function toJoinRequest(userId: string, r: MockRequest): JoinRequest {
  return {
    user: toPublicProfile(userById(userId)),
    status: r.status,
    message: r.message,
    createdAt: r.createdAt,
    decidedAt: r.decidedAt,
  }
}

const isClosed = (a: MockActivity) => ['cancelled', 'past'].includes(toActivity(a).status)
const isParticipant = (a: MockActivity, userId: string) =>
  a.participants.some((p) => p.userId === userId)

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
    get: mockViewer.activities.get.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      return toDetail(a, context.userId)
    }),
    create: mockAuthed.activities.create.handler(({ input, context }) => {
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
    update: mockAuthed.activities.update.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      if (a.hostId !== context.userId) throw errors.FORBIDDEN()
      if (isClosed(a)) throw errors.ACTIVITY_CLOSED()
      const { id: _id, ...patch } = input
      Object.assign(a, Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)))
      return toActivity(a)
    }),
    cancel: mockAuthed.activities.cancel.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      if (a.hostId !== context.userId) throw errors.FORBIDDEN()
      if (isClosed(a)) throw errors.ACTIVITY_CLOSED()
      a.stored = 'cancelled'
      return toActivity(a)
    }),
    join: mockAuthed.activities.join.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      if (a.hostId === context.userId) throw errors.HOST_CANNOT_JOIN()
      if (isClosed(a)) throw errors.ACTIVITY_CLOSED()
      if (isParticipant(a, context.userId)) throw errors.ALREADY_JOINED()
      const key = requestKey(a.id, context.userId)
      const existing = requests.get(key)
      if (existing?.status === 'pending') throw errors.REQUEST_PENDING()
      if (existing?.status === 'rejected') throw errors.REQUEST_REJECTED()
      if (toActivity(a).status === 'full') throw errors.ACTIVITY_FULL()
      requests.set(key, {
        status: 'pending',
        message: input.message || null,
        createdAt: new Date(),
        decidedAt: null,
      })
      return toDetail(a, context.userId)
    }),
    leave: mockAuthed.activities.leave.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      if (isClosed(a)) throw errors.ACTIVITY_CLOSED()
      const key = requestKey(a.id, context.userId)
      if (isParticipant(a, context.userId)) {
        a.participants = a.participants.filter((p) => p.userId !== context.userId)
        requests.delete(key)
      } else if (requests.get(key)?.status === 'pending') {
        requests.delete(key)
      } else {
        throw errors.NOT_JOINED()
      }
      return toDetail(a, context.userId)
    }),
    requests: mockAuthed.activities.requests.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      if (a.hostId !== context.userId) throw errors.FORBIDDEN()
      return [...requests.entries()]
        .filter(([key, r]) => key.startsWith(`${a.id}:`) && r.status === input.status)
        .toSorted(([, x], [, y]) => x.createdAt.getTime() - y.createdAt.getTime())
        .map(([key, r]) => toJoinRequest(key.slice(a.id.length + 1), r))
    }),
    approve: mockAuthed.activities.approve.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      if (a.hostId !== context.userId) throw errors.FORBIDDEN()
      const r = requests.get(requestKey(a.id, input.userId))
      if (!r) throw errors.NOT_FOUND()
      if (isClosed(a)) throw errors.ACTIVITY_CLOSED()
      if (r.status !== 'pending') throw errors.REQUEST_NOT_PENDING()
      if (toActivity(a).status === 'full') throw errors.ACTIVITY_FULL()
      const now = new Date()
      a.participants.push({ userId: input.userId, joinedAt: now })
      Object.assign(r, { status: 'approved', decidedAt: now })
      return toJoinRequest(input.userId, r)
    }),
    reject: mockAuthed.activities.reject.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      if (a.hostId !== context.userId) throw errors.FORBIDDEN()
      const r = requests.get(requestKey(a.id, input.userId))
      if (!r) throw errors.NOT_FOUND()
      if (isClosed(a)) throw errors.ACTIVITY_CLOSED()
      if (r.status !== 'pending') throw errors.REQUEST_NOT_PENDING()
      Object.assign(r, { status: 'rejected', decidedAt: new Date() })
      return toJoinRequest(input.userId, r)
    }),
    kick: mockAuthed.activities.kick.handler(({ input, context, errors }) => {
      const a = store.get(input.id)
      if (!a) throw errors.NOT_FOUND()
      if (a.hostId !== context.userId) throw errors.FORBIDDEN()
      if (isClosed(a)) throw errors.ACTIVITY_CLOSED()
      if (!isParticipant(a, input.userId)) throw errors.NOT_JOINED()
      a.participants = a.participants.filter((p) => p.userId !== input.userId)
      const key = requestKey(a.id, input.userId)
      const now = new Date()
      const existing = requests.get(key)
      requests.set(key, {
        status: 'rejected',
        message: existing?.message ?? null,
        createdAt: existing?.createdAt ?? now,
        decidedAt: now,
      })
      return toDetail(a, context.userId)
    }),
  },
  me: {
    get: mockAuthed.me.get.handler(({ context }) => toMe(userById(context.userId))),
    saveProfile: mockSignedIn.me.saveProfile.handler(({ input, context }) => {
      const existing = findByAuthId(context.authId)
      const user: MockUser = existing
        ? Object.assign(existing, input)
        : { ...input, id: crypto.randomUUID(), authId: context.authId, avatarUrl: null }
      users.set(user.id, user)
      return toMe(user)
    }),
    activities: mockAuthed.me.activities.handler(({ input, context }) =>
      [...store.values()]
        .filter((a) =>
          input.role === 'hosting' ? a.hostId === context.userId : isParticipant(a, context.userId),
        )
        .map(toActivity),
    ),
    requests: mockAuthed.me.requests.handler(({ context }) =>
      [...requests.entries()]
        .filter(([key, r]) => key.endsWith(`:${context.userId}`) && r.status !== 'approved')
        .toSorted(([, x], [, y]) => y.createdAt.getTime() - x.createdAt.getTime())
        .map(([key, r]) => ({
          activity: toActivity(store.get(key.slice(0, -(context.userId.length + 1)))!),
          status: r.status,
          createdAt: r.createdAt,
        })),
    ),
  },
  users: {
    get: mockAuthed.users.get.handler(({ input, errors }) => {
      const user = users.get(input.id)
      if (!user) throw errors.NOT_FOUND()
      return toPublicProfile(user)
    }),
  },
})
