import { Link } from '@tanstack/react-router'
import type { Activity } from '@cabs/contract'

import { categoryLabel, formatWhenShort, statusLine } from '#/features/discover/format'
import { cn } from '#/lib/utils'

const stickerTone: Record<Activity['status'], string> = {
  open: 'bg-sun',
  full: 'bg-pink',
  cancelled: 'bg-muted-ink',
  past: 'bg-muted-ink',
}

export function ActivityCard({ activity }: { activity: Activity }) {
  return (
    <Link
      to="/activities/$activityId"
      params={{ activityId: activity.id }}
      className="group block rounded-card border-2 border-ink bg-cream p-3.5 text-left no-underline pop-sm transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:pop"
      data-testid="activity-card"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="m-0 text-[13px] font-bold">
          {categoryLabel(activity.category)} · {statusLine(activity)}
        </p>
        <span
          className={cn(
            'rounded-pill border-2 border-ink px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider',
            stickerTone[activity.status],
          )}
        >
          {activity.status === 'open' ? 'Open' : activity.status}
        </span>
      </div>

      <h3 className="mt-1 mb-1.5 font-display text-[19px] leading-tight font-extrabold">
        {activity.title}
      </h3>

      <p className="m-0 text-[13px] text-ink-soft">
        {formatWhenShort(activity.startsAt)} · {activity.locationName}
      </p>
      <p className="m-0 text-[13px] text-ink-soft">Organized by {activity.host.name}</p>
    </Link>
  )
}

export function ActivityCardSkeleton() {
  return <div className="h-[132px] animate-pulse rounded-card border-2 border-ink/20 bg-cream/70" />
}
