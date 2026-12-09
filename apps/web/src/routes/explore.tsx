import { CategorySlugSchema } from '@cabs/contract'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import * as z from 'zod'

import { ActionButton } from '#/components/action'
import { ActivityCardSkeleton } from '#/components/activity-card'
import { ActivityList } from '#/components/activity-list'
import { Page, PageHeading, Panel } from '#/components/page'
import { activityListOptions, ActivityFeed } from '#/features/discover/activity-feed'
import { CategoryFilter } from '#/features/discover/category-filter'
import { SearchBox } from '#/features/discover/search-box'

const searchSchema = z.object({
  category: CategorySlugSchema.optional().catch(undefined),
  q: z.string().trim().max(100).optional().catch(undefined),
})

export const Route = createFileRoute('/explore')({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ category: search.category, q: search.q }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureInfiniteQueryData(activityListOptions(deps)),
  head: () => ({
    meta: [{ title: 'Explore meetups — cabss.' }],
  }),
  component: Explore,
  pendingComponent: ExplorePending,
  errorComponent: ExploreError,
})

function Explore() {
  const { category, q } = Route.useSearch()
  const navigate = useNavigate({ from: '/explore' })
  const filtered = Boolean(category || q)

  return (
    <Page>
      <PageHeading
        kicker="Explore"
        title="Find your people."
        titleClassName="text-primary"
        description="Browse upcoming meetups in Jakarta."
      />

      <Panel className="mb-7 flex flex-col gap-4">
        <SearchBox value={q ?? ''} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <CategoryFilter active={category} />
          {filtered ? (
            <ActionButton
              variant="ghost"
              size="sm"
              onClick={() => void navigate({ to: '/explore', search: {} })}
            >
              Clear filters
            </ActionButton>
          ) : null}
        </div>
      </Panel>

      <ActivityFeed filters={{ category, q }} />
    </Page>
  )
}

function ExplorePending() {
  return (
    <Page>
      <PageHeading
        kicker="Explore"
        title="Find your people."
        titleClassName="text-primary"
        description="Browse upcoming meetups in Jakarta."
      />
      <ActivityList className="mt-4">
        {Array.from({ length: 6 }, (_, index) => (
          <li key={index}>
            <ActivityCardSkeleton />
          </li>
        ))}
      </ActivityList>
    </Page>
  )
}

function ExploreError({ reset }: { error: unknown; reset: () => void }) {
  return (
    <Page>
      <PageHeading
        kicker="Explore"
        title="The list did not load."
        description="Something went wrong fetching meetups. Try again in a moment."
      />
      <ActionButton onClick={reset}>Try again</ActionButton>
    </Page>
  )
}
