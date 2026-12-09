import { relations, sql } from 'drizzle-orm'
import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'

const createdAt = () =>
  integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`)

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  avatarUrl: text('avatar_url'),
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

export const usersRelations = relations(users, ({ many }) => ({
  hosting: many(activities),
  participations: many(participants),
}))

export const activitiesRelations = relations(activities, ({ one, many }) => ({
  host: one(users, { fields: [activities.hostId], references: [users.id] }),
  participants: many(participants),
}))

export const participantsRelations = relations(participants, ({ one }) => ({
  activity: one(activities, { fields: [participants.activityId], references: [activities.id] }),
  user: one(users, { fields: [participants.userId], references: [users.id] }),
}))
