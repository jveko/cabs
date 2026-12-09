import * as z from 'zod'

export const CATEGORIES = [
  { slug: 'running', label: 'Running', group: 'sport' },
  { slug: 'cycling', label: 'Cycling', group: 'sport' },
  { slug: 'football', label: 'Football', group: 'sport' },
  { slug: 'basketball', label: 'Basketball', group: 'sport' },
  { slug: 'badminton', label: 'Badminton', group: 'sport' },
  { slug: 'hiking', label: 'Hiking', group: 'outdoor' },
  { slug: 'camping', label: 'Camping', group: 'outdoor' },
  { slug: 'concert', label: 'Concert', group: 'music' },
  { slug: 'festival', label: 'Festival', group: 'music' },
  { slug: 'boardgames', label: 'Board games', group: 'social' },
  { slug: 'other', label: 'Other', group: 'social' },
] as const

export const CategorySlugSchema = z.enum(
  CATEGORIES.map((c) => c.slug) as [
    (typeof CATEGORIES)[number]['slug'],
    ...(typeof CATEGORIES)[number]['slug'][],
  ],
)
export type CategorySlug = z.infer<typeof CategorySlugSchema>

export const CategorySchema = z.object({
  slug: CategorySlugSchema,
  label: z.string(),
  group: z.enum(['sport', 'outdoor', 'music', 'social']),
})
export type Category = z.infer<typeof CategorySchema>

export const UserSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(80),
  avatarUrl: z.url().nullable(),
})
export type User = z.infer<typeof UserSchema>

/** `open` and `cancelled` are stored; `full` and `past` are derived when reading. */
export const ActivityStatusSchema = z.enum(['open', 'full', 'past', 'cancelled'])
export type ActivityStatus = z.infer<typeof ActivityStatusSchema>

export const ActivitySchema = z.object({
  id: z.string(),
  title: z.string().min(3).max(120),
  description: z.string().max(4000),
  category: CategorySlugSchema,
  locationName: z.string().min(2).max(200),
  startsAt: z.date(),
  endsAt: z.date().nullable(),
  /** Total seats including the host. */
  capacity: z.int().min(2).max(500),
  /** Attendees including the host, so it is always >= 1. */
  participantCount: z.int().min(1),
  status: ActivityStatusSchema,
  host: UserSchema,
  createdAt: z.date(),
})
export type Activity = z.infer<typeof ActivitySchema>

export const ParticipantSchema = z.object({
  user: UserSchema,
  joinedAt: z.date(),
})
export type Participant = z.infer<typeof ParticipantSchema>

export const ActivityDetailSchema = ActivitySchema.extend({
  participants: z.array(ParticipantSchema),
  /** Whether the current user has joined (false when the current user is the host). */
  viewerHasJoined: z.boolean(),
  viewerIsHost: z.boolean(),
})
export type ActivityDetail = z.infer<typeof ActivityDetailSchema>

const ActivityFieldsSchema = z.object({
  title: ActivitySchema.shape.title,
  description: ActivitySchema.shape.description.default(''),
  category: CategorySlugSchema,
  locationName: ActivitySchema.shape.locationName,
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date().nullable().default(null),
  capacity: ActivitySchema.shape.capacity,
})

const endsAfterStart = (v: { startsAt?: Date; endsAt?: Date | null }) =>
  !v.endsAt || !v.startsAt || v.endsAt > v.startsAt

export const CreateActivityInputSchema = ActivityFieldsSchema.refine(endsAfterStart, {
  message: 'endsAt must be after startsAt',
  path: ['endsAt'],
})
export type CreateActivityInput = z.input<typeof CreateActivityInputSchema>

export const UpdateActivityInputSchema = ActivityFieldsSchema.partial()
  .extend({ id: z.string() })
  .refine(endsAfterStart, { message: 'endsAt must be after startsAt', path: ['endsAt'] })
export type UpdateActivityInput = z.input<typeof UpdateActivityInputSchema>

export const ListActivitiesInputSchema = z.object({
  category: CategorySlugSchema.optional(),
  q: z.string().trim().max(100).optional(),
  /** Only activities starting at or after this date. Defaults to now on the server. */
  from: z.coerce.date().optional(),
  includeFull: z.boolean().default(true),
  limit: z.int().min(1).max(50).default(20),
  cursor: z.string().optional(),
})
export type ListActivitiesInput = z.input<typeof ListActivitiesInputSchema>

export const ActivityPageSchema = z.object({
  items: z.array(ActivitySchema),
  nextCursor: z.string().nullable(),
})
export type ActivityPage = z.infer<typeof ActivityPageSchema>

export const IdInputSchema = z.object({ id: z.string() })
