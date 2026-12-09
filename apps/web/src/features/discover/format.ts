import { CATEGORIES, type Activity, type CategorySlug } from '@cabs/contract'

/** The product is Jakarta-based; formatting in WIB keeps server and client HTML identical. */
const ZONE = 'Asia/Jakarta'

const longDay = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: ZONE,
})

const shortDay = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: ZONE,
})

const clock = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: ZONE,
})

export function formatWhenLong(value: Date | string) {
  const date = new Date(value)
  return `${longDay.format(date)} · ${clock.format(date)} WIB`
}

export function formatWhenShort(value: Date | string) {
  const date = new Date(value)
  return `${shortDay.format(date)} · ${clock.format(date)}`
}

/** `SAT 12 DEC`, the date chip above an agenda panel. */
export function formatDayChip(value: Date | string) {
  return shortDay.format(new Date(value)).toUpperCase()
}

export function categoryLabel(slug: CategorySlug) {
  return CATEGORIES.find((category) => category.slug === slug)?.label ?? 'Activity'
}

export function spotsLeft(activity: Pick<Activity, 'capacity' | 'participantCount'>) {
  return Math.max(activity.capacity - activity.participantCount, 0)
}

export function seatsLabel(activity: Pick<Activity, 'capacity' | 'participantCount'>) {
  const left = spotsLeft(activity)
  if (left === 0) return 'All spots filled'
  return `${left} ${left === 1 ? 'spot' : 'spots'} left`
}

export function statusLine(activity: Activity) {
  if (activity.status === 'cancelled') return 'Cancelled'
  if (activity.status === 'full') return 'Full'
  if (activity.status === 'past') return 'Already happened'
  return seatsLabel(activity)
}
