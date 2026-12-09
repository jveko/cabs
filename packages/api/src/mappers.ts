import {
  ageOn,
  type Activity,
  type ActivityStatus,
  type CategorySlug,
  type Me,
  type PublicProfile,
  type User,
} from '@cabs/contract'
import type { schema } from '@cabs/db'

type UserRow = typeof schema.users.$inferSelect
type ActivityRow = typeof schema.activities.$inferSelect

export function toUser(row: UserRow): User {
  return { id: row.id, name: row.name, avatarEmoji: row.avatarEmoji, avatarUrl: row.avatarUrl }
}

export function toMe(row: UserRow): Me {
  return {
    ...toUser(row),
    gender: row.gender,
    birthPlace: row.birthPlace,
    birthDate: row.birthDate,
    bio: row.bio,
    interests: row.interests as CategorySlug[],
  }
}

/** What other users see: age instead of the birth place and date. */
export function toPublicProfile(row: UserRow, now = new Date()): PublicProfile {
  return {
    ...toUser(row),
    gender: row.gender,
    age: ageOn(row.birthDate, now),
    bio: row.bio,
    interests: row.interests as CategorySlug[],
  }
}

export function deriveStatus(
  row: Pick<ActivityRow, 'status' | 'startsAt' | 'capacity'>,
  participantCount: number,
  now = new Date(),
): ActivityStatus {
  if (row.status === 'cancelled') return 'cancelled'
  if (row.startsAt <= now) return 'past'
  if (participantCount >= row.capacity) return 'full'
  return 'open'
}

/** `participantCount` includes the host. */
export function toActivity(row: ActivityRow, host: UserRow, participantCount: number): Activity {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category as CategorySlug,
    locationName: row.locationName,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    capacity: row.capacity,
    participantCount,
    status: deriveStatus(row, participantCount),
    host: toUser(host),
    createdAt: row.createdAt,
  }
}
