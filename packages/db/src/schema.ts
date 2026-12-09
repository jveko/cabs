import { relations, sql } from 'drizzle-orm'
import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'

const createdAt = () =>
  integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`)

/**
 * A row exists only once the profile is complete (see `me.saveProfile`), so every profile
 * column except `bio` is required.
 */
export const users = sqliteTable('users', {
  /** Server-generated UUID. Used by every relation and exposed in the API. */
  id: text('id').primaryKey(),
  /** Sign-in identity: the Clerk user id, or a dev id such as `u_bima`. Never exposed. */
  authId: text('auth_id').notNull().unique(),
  name: text('name').notNull(),
  avatarEmoji: text('avatar_emoji').notNull(),
  avatarUrl: text('avatar_url'),
  gender: text('gender', { enum: ['male', 'female'] }).notNull(),
  birthPlace: text('birth_place').notNull(),
  birthDate: integer('birth_date', { mode: 'timestamp_ms' }).notNull(),
  bio: text('bio').notNull().default(''),
  /** Category slugs from @cabs/contract, 1 to 5 of them. */
  interests: text('interests', { mode: 'json' }).$type<string[]>().notNull(),
  createdAt: createdAt(),
})

export const activities = sqliteTable(
  'activities',
  {
    id: text('id').primaryKey(),
    hostId: text('host_id')
      .notNull()
      .references(() => users.id),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    /** One of CATEGORIES[number].slug from @cabs/contract. */
    category: text('category').notNull(),
    locationName: text('location_name').notNull(),
    startsAt: integer('starts_at', { mode: 'timestamp_ms' }).notNull(),
    endsAt: integer('ends_at', { mode: 'timestamp_ms' }),
    capacity: integer('capacity').notNull(),
    /** Stored status: 'open' | 'cancelled'. 'full' and 'past' are derived. */
    status: text('status', { enum: ['open', 'cancelled'] })
      .notNull()
      .default('open'),
    createdAt: createdAt(),
  },
  (t) => [
    index('activities_category_starts_at_idx').on(t.category, t.startsAt),
    index('activities_host_idx').on(t.hostId),
  ],
)

export const participants = sqliteTable(
  'participants',
  {
    activityId: text('activity_id')
      .notNull()
      .references(() => activities.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id),
    joinedAt: integer('joined_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (t) => [
    primaryKey({ columns: [t.activityId, t.userId] }),
    index('participants_user_idx').on(t.userId),
  ],
)

/**
 * One request per user per activity. `rejected` also marks participants the host kicked, and
 * blocks new requests to that activity.
 */
export const joinRequests = sqliteTable(
  'join_requests',
  {
    activityId: text('activity_id')
      .notNull()
      .references(() => activities.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id),
    status: text('status', { enum: ['pending', 'approved', 'rejected'] }).notNull(),
    message: text('message'),
    createdAt: createdAt(),
    decidedAt: integer('decided_at', { mode: 'timestamp_ms' }),
  },
  (t) => [
    primaryKey({ columns: [t.activityId, t.userId] }),
    index('join_requests_user_idx').on(t.userId),
  ],
)

export const usersRelations = relations(users, ({ many }) => ({
  hosting: many(activities),
  participations: many(participants),
  joinRequests: many(joinRequests),
}))

export const activitiesRelations = relations(activities, ({ one, many }) => ({
  host: one(users, { fields: [activities.hostId], references: [users.id] }),
  participants: many(participants),
  joinRequests: many(joinRequests),
}))

export const participantsRelations = relations(participants, ({ one }) => ({
  activity: one(activities, { fields: [participants.activityId], references: [activities.id] }),
  user: one(users, { fields: [participants.userId], references: [users.id] }),
}))

export const joinRequestsRelations = relations(joinRequests, ({ one }) => ({
  activity: one(activities, { fields: [joinRequests.activityId], references: [activities.id] }),
  user: one(users, { fields: [joinRequests.userId], references: [users.id] }),
}))
