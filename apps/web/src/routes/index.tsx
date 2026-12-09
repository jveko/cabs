import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

import { orpc } from '#/orpc/client'

const upcoming = orpc.activities.list.queryOptions({ input: { limit: 12 } })

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(upcoming),
  component: Home,
})

function Home() {
  const { data } = useSuspenseQuery(upcoming)

  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      <section className="mb-8">
        <p className="island-kicker mb-3">Find your people</p>
        <h1 className="display-title mb-3 text-4xl font-bold tracking-tight text-[var(--sea-ink)] sm:text-5xl">
          Upcoming activities
        </h1>
      </section>

      <ul
        className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3"
        data-testid="activity-list"
      >
        {data.items.map((activity) => (
          <li
            key={activity.id}
            className="island-shell rounded-2xl p-5"
            data-testid="activity-card"
          >
            <p className="island-kicker mb-1">{activity.category}</p>
            <h2 className="mb-2 text-base font-semibold text-[var(--sea-ink)]">{activity.title}</h2>
            <p className="m-0 text-sm text-[var(--sea-ink-soft)]">
              {activity.locationName} · {activity.startsAt.toLocaleDateString()}
            </p>
            <p className="m-0 mt-2 text-sm text-[var(--sea-ink-soft)]">
              {activity.participantCount}/{activity.capacity} going · hosted by {activity.host.name}
              {activity.status === 'full' ? ' · full' : ''}
            </p>
          </li>
        ))}
      </ul>
    </main>
  )
}
