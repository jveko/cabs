import type { Activity } from '@cabs/contract'
import { Link } from '@tanstack/react-router'

import { coverFor } from '#/features/discover/cover'
import { categoryLabel, formatWhenShort, statusLine } from '#/features/discover/format'
import { initials } from '#/lib/initials'
import { cn } from '#/lib/utils'

function Face({ name, tone }: { name: string; tone: 'mint' | 'lilac' }) {
  return (
    <span
      className={cn(
        'grid size-[29px] shrink-0 place-items-center rounded-full text-[10px] font-bold text-text ring-2 ring-surface',
        tone === 'mint' ? 'bg-mint' : 'bg-lilac',
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}

export function ActivityCard({ activity }: { activity: Activity }) {
  const closed = activity.status === 'cancelled' || activity.status === 'past'
  const others = Math.max(activity.participantCount - 1, 0)

  return (
    <Link
      to="/activities/$activityId"
      params={{ activityId: activity.id }}
      className="group flex h-full flex-col overflow-hidden rounded-group border border-line bg-surface no-underline shadow-card transition-shadow duration-200 hover:shadow-panel"
      data-testid="activity-card"
    >
      <div className="p-3 pb-0">
        <img
          src={coverFor(activity.category)}
          alt=""
          loading="lazy"
          className={cn(
            'h-[175px] w-full rounded-[17px] object-cover [object-position:center_38%]',
            closed && 'opacity-60 grayscale',
          )}
        />
      </div>

      <div className="px-4 pt-3">
        <p className="m-0 text-[12px] font-semibold text-body">
          {categoryLabel(activity.category)} · {statusLine(activity)}
        </p>
        <h3 className="mt-1 mb-1.5 text-[18px] leading-[1.18] font-extrabold tracking-[-0.02em] text-text">
          {activity.title}
        </h3>
        <p className="m-0 text-[13px] text-body">
          {formatWhenShort(activity.startsAt)} · {activity.locationName}
        </p>
        <p className="m-0 text-[13px] text-body">Organized by {activity.host.name}</p>
      </div>

      <div className="mt-auto flex items-center justify-between px-4 pt-4 pb-3">
        <div className="flex items-center">
          <Face name={activity.host.name} tone="mint" />
          {others > 0 ? (
            <span className="grid size-[29px] shrink-0 place-items-center rounded-full bg-lilac text-[10px] font-bold text-text ring-2 ring-surface -ml-[7px]">
              +{others}
            </span>
          ) : null}
        </div>
        <span className="text-[13px] font-bold text-primary">View group ›</span>
      </div>
    </Link>
  )
}

export function ActivityCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-group border border-line bg-surface p-3 shadow-card">
      <div className="h-[175px] w-full animate-pulse rounded-[17px] bg-tint" />
      <div className="mt-4 h-3 w-24 animate-pulse rounded-pill bg-tint" />
      <div className="mt-2 h-5 w-3/4 animate-pulse rounded-pill bg-tint" />
      <div className="mt-2 mb-4 h-3 w-1/2 animate-pulse rounded-pill bg-tint" />
    </div>
  )
}
