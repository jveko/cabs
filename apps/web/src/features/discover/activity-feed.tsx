import type { CategorySlug } from '@cabs/contract'
import { useSuspenseInfiniteQuery } from '@tanstack/react-query'

import { ActionButton, ActionLink } from '#/components/action'
import { ActivityCard } from '#/components/activity-card'
import { ActivityList } from '#/components/activity-list'
import { orpc } from '#/orpc/client'

export interface ActivityFilters {
  category?: CategorySlug
  q?: string
}

/** Shared between the route loader (prefetch) and the screen (read). */
export function activityListOptions(filters: ActivityFilters) {
  return orpc.activities.list.infiniteOptions({
    input: (cursor: string | undefined) => ({
      ...filters,
      cursor,
      limit: 12,
      includeFull: true,
    }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  })
}

export function ActivityFeed({ filters }: { filters: ActivityFilters }) {
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = useSuspenseInfiniteQuery(
    activityListOptions(filters),
  )
  const items = data.pages.flatMap((page) => page.items)

  if (items.length === 0) {
    return (
      <div className="rounded-panel border border-dashed border-line bg-surface px-6 py-12 text-center">
        <p className="m-0 font-display text-[20px] font-extrabold">No activities here yet.</p>
        <p className="m-0 mt-1 mb-5 text-body">
          Nothing matches that search. Clear the filters, or make the first plan.
        </p>
        <ActionLink to="/activities/new">Host an activity</ActionLink>
      </div>
    )
  }

  return (
    <div>
      <ActivityList>
        {items.map((activity) => (
          <li key={activity.id}>
            <ActivityCard activity={activity} />
          </li>
        ))}
      </ActivityList>

      {hasNextPage ? (
        <div className="mt-8 flex justify-center">
          <ActionButton
            variant="outline"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? 'Loading…' : 'Load more activities'}
          </ActionButton>
        </div>
      ) : null}
    </div>
  )
}
