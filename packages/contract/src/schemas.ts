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

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

/** One emoji, including skin tones, ZWJ sequences (👨‍👩‍👧) and flags (🇮🇩). */
const isSingleEmoji = (value: string) =>
  [...graphemes.segment(value)].length === 1 &&
  (/^\p{Extended_Pictographic}/u.test(value) || /^\p{Regional_Indicator}{2}$/u.test(value))

export const EmojiSchema = z.string().max(32).refine(isSingleEmoji, { message: 'Pick one emoji' })

/**
 * Minimal user shape, embedded wherever a person is shown (activity host, participants).
 * `id` is a server-generated UUID. It is not the sign-in provider's id, which the server keeps
 * as `auth_id` and never exposes.
 */
export const UserSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1).max(80),
  /** The avatar for now. */
  avatarEmoji: EmojiSchema,
  /** Reserved for uploaded avatars later. */
  avatarUrl: z.url().nullable(),
})
export type User = z.infer<typeof UserSchema>

export const GenderSchema = z.enum(['male', 'female'])
export type Gender = z.infer<typeof GenderSchema>

export const InterestsSchema = z
  .array(CategorySlugSchema)
  .min(1)
  .max(5)
  .refine((v) => new Set(v).size === v.length, { message: 'Interests must be unique' })

const BirthPlaceSchema = z.string().trim().min(2).max(100)
const BioSchema = z.string().trim().max(500)

/** Everything is required except `bio`. Saving it the first time creates the user. */
export const SaveProfileInputSchema = z.object({
  name: UserSchema.shape.name,
  avatarEmoji: EmojiSchema,
  gender: GenderSchema,
  birthPlace: BirthPlaceSchema,
  birthDate: z.coerce
    .date()
    .refine((d) => d < new Date(), { message: 'Birth date must be in the past' }),
  bio: BioSchema.default(''),
  interests: InterestsSchema,
})
export type SaveProfileInput = z.input<typeof SaveProfileInputSchema>

/** The signed-in user's own, complete profile. */
export const MeSchema = UserSchema.extend({
  gender: GenderSchema,
  birthPlace: BirthPlaceSchema,
  birthDate: z.date(),
  bio: BioSchema,
  interests: InterestsSchema,
})
export type Me = z.infer<typeof MeSchema>

/** What other users see. Shows `age` and never the birth place or birth date. */
export const PublicProfileSchema = UserSchema.extend({
  gender: GenderSchema,
  age: z.int().min(0),
  bio: BioSchema,
  interests: InterestsSchema,
})
export type PublicProfile = z.infer<typeof PublicProfileSchema>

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

/**
 * Every join is a request the host decides on. `rejected` also covers participants the host
 * kicked. Rejected users cannot request the same activity again.
 */
export const JoinRequestStatusSchema = z.enum(['pending', 'approved', 'rejected'])
export type JoinRequestStatus = z.infer<typeof JoinRequestStatusSchema>

export const ViewerRequestSchema = z.object({
  status: JoinRequestStatusSchema,
  createdAt: z.date(),
})
export type ViewerRequest = z.infer<typeof ViewerRequestSchema>

export const ActivityDetailSchema = ActivitySchema.extend({
  participants: z.array(ParticipantSchema),
  /** Whether the current user is a participant (false when the current user is the host). */
  viewerHasJoined: z.boolean(),
  viewerIsHost: z.boolean(),
  /** The current user's join request, or null when they have none (or are anonymous). */
  viewerRequest: ViewerRequestSchema.nullable(),
})
export type ActivityDetail = z.infer<typeof ActivityDetailSchema>

/** A request as the host sees it, with the requester's public profile. */
export const JoinRequestSchema = z.object({
  user: PublicProfileSchema,
  status: JoinRequestStatusSchema,
  message: z.string().nullable(),
  createdAt: z.date(),
  decidedAt: z.date().nullable(),
})
export type JoinRequest = z.infer<typeof JoinRequestSchema>

/** A request as the requester sees it, in `me.requests`. */
export const MyRequestSchema = z.object({
  activity: ActivitySchema,
  status: JoinRequestStatusSchema,
  createdAt: z.date(),
})
export type MyRequest = z.infer<typeof MyRequestSchema>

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

export const JoinInputSchema = IdInputSchema.extend({
  /** Optional note to the host. */
  message: z.string().trim().max(500).optional(),
})
export type JoinInput = z.input<typeof JoinInputSchema>

export const ListRequestsInputSchema = IdInputSchema.extend({
  status: JoinRequestStatusSchema.default('pending'),
})
export type ListRequestsInput = z.input<typeof ListRequestsInputSchema>

/** `id` is the activity, `userId` is the requester or participant the host acts on. */
export const MemberInputSchema = IdInputSchema.extend({ userId: z.string() })
export type MemberInput = z.input<typeof MemberInputSchema>
