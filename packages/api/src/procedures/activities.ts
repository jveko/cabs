import type { ActivityDetail } from '@cabs/contract'
import { schema, type Db } from '@cabs/db'
import { ORPCError } from '@orpc/server'
import { and, asc, eq, gt, gte, like, ne, or, sql } from 'drizzle-orm'

import { authed, os, withViewer } from '../base'
import { toActivity, toUser } from '../mappers'

const { activities, joinRequests, participants, users } = schema

/** Attendee count including the host. */
const participantCount = sql<number>`(
  select count(*) from ${participants} where ${participants.activityId} = ${activities.id}
) + 1`.mapWith(Number)

function encodeCursor(startsAt: Date, id: string) {
  return `${startsAt.getTime()}_${id}`
}

function decodeCursor(cursor: string) {
  const [time, ...id] = cursor.split('_')
  return { startsAt: new Date(Number(time)), id: id.join('_') }
}

export const activitiesRouter = os.activities.router({
  list: os.activities.list.handler(async ({ input, context }) => {
    const after = input.cursor ? decodeCursor(input.cursor) : null
    const rows = await context.db
      .select({ activity: activities, host: users, participantCount })
      .from(activities)
      .innerJoin(users, eq(users.id, activities.hostId))
      .where(
        and(
          ne(activities.status, 'cancelled'),
          gte(activities.startsAt, input.from ?? new Date()),
          input.category ? eq(activities.category, input.category) : undefined,
          input.q
            ? or(
                like(activities.title, `%${input.q}%`),
                like(activities.description, `%${input.q}%`),
              )
            : undefined,
          input.includeFull ? undefined : sql`${participantCount} < ${activities.capacity}`,
          after
            ? or(
                gt(activities.startsAt, after.startsAt),
                and(eq(activities.startsAt, after.startsAt), gt(activities.id, after.id)),
              )
            : undefined,
        ),
      )
      .orderBy(asc(activities.startsAt), asc(activities.id))
      .limit(input.limit + 1)

    const page = rows.slice(0, input.limit)
    const last = page.at(-1)
    return {
      items: page.map((r) => toActivity(r.activity, r.host, r.participantCount)),
      nextCursor:
        rows.length > input.limit && last
          ? encodeCursor(last.activity.startsAt, last.activity.id)
          : null,
    }
  }),

  get: withViewer.activities.get.handler(async ({ input, context, errors }) => {
    const detail = await loadActivityDetail(context.db, input.id, context.userId)
    if (!detail) throw errors.NOT_FOUND()
    return detail
  }),

  // TODO(backend): implement the procedures below against D1.
  create: authed.activities.create.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
  update: authed.activities.update.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
  cancel: authed.activities.cancel.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
  join: authed.activities.join.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
  leave: authed.activities.leave.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
  requests: authed.activities.requests.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
  approve: authed.activities.approve.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
  reject: authed.activities.reject.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
  kick: authed.activities.kick.handler(() => {
    throw new ORPCError('NOT_IMPLEMENTED')
  }),
})

/** Activity with participants and the viewer's flags, or null when it does not exist. */
export async function loadActivityDetail(
  db: Db,
  id: string,
  viewerId: string | null,
): Promise<ActivityDetail | null> {
  const row = await db.query.activities.findFirst({
    where: eq(activities.id, id),
    with: { host: true, participants: { with: { user: true } } },
  })
  if (!row) return null

  const request = viewerId
    ? await db.query.joinRequests.findFirst({
        columns: { status: true, createdAt: true },
        where: and(eq(joinRequests.activityId, id), eq(joinRequests.userId, viewerId)),
      })
    : undefined

  return {
    ...toActivity(row, row.host, row.participants.length + 1),
    participants: row.participants.map((p) => ({ user: toUser(p.user), joinedAt: p.joinedAt })),
    viewerIsHost: row.hostId === viewerId,
    viewerHasJoined: row.participants.some((p) => p.userId === viewerId),
    viewerRequest: request ?? null,
  }
}
