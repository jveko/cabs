import type { Activity } from '@cabs/contract'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

import { ActionAnchor, ActionLink } from '#/components/action'
import { ActivityCard } from '#/components/activity-card'
import { Page, PageHeading, Panel, SectionTitle } from '#/components/page'
import { initials } from '#/lib/initials'
import { orpc } from '#/orpc/client'

const meOptions = orpc.me.get.queryOptions({ retry: false })
const hostingOptions = orpc.me.activities.queryOptions({ input: { role: 'hosting' }, retry: false })
const joinedOptions = orpc.me.activities.queryOptions({ input: { role: 'joined' }, retry: false })

export const Route = createFileRoute('/profile')({
  loader: async ({ context }) => {
    // Signed-out visitors fall through to the panel below instead of failing the route.
    await Promise.all([
      context.queryClient.ensureQueryData(meOptions).catch(() => undefined),
      context.queryClient.ensureQueryData(hostingOptions).catch(() => undefined),
      context.queryClient.ensureQueryData(joinedOptions).catch(() => undefined),
    ])
  },
  head: () => ({
    meta: [{ title: 'Your profile — cabss.' }],
  }),
  component: Profile,
})

/** Cancelled and past plans stay on /me; the profile only shows what is still coming up. */
function upcoming(activities: Activity[] | undefined) {
  return (activities ?? []).filter((a) => a.status === 'open' || a.status === 'full')
}

function PlanList({
  title,
  activities,
  empty,
  action,
}: {
  title: string
  activities: Activity[]
  empty: string
  action: React.ReactNode
}) {
  return (
    <section className="mt-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <SectionTitle className="mb-0">{title}</SectionTitle>
        {action}
      </div>

      {activities.length === 0 ? (
        <p className="m-0 rounded-panel border border-dashed border-line bg-surface px-5 py-8 text-center text-[14px] text-body">
          {empty}
        </p>
      ) : (
        <ul className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {activities.slice(0, 3).map((activity) => (
            <li key={activity.id}>
              <ActivityCard activity={activity} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Profile() {
  const me = useQuery(meOptions)
  const hosting = useQuery({ ...hostingOptions, enabled: Boolean(me.data) })
  const joined = useQuery({ ...joinedOptions, enabled: Boolean(me.data) })

  if (me.isError) {
    return (
      <Page>
        <PageHeading
          kicker="Profile"
          title="Sign in to see your profile."
          description="Your hosted and joined plans are attached to your account."
        />
        <div className="flex flex-wrap gap-3">
          <ActionAnchor href="/sign-in">Sign in</ActionAnchor>
          <ActionLink to="/explore" variant="outline">
            Explore meetups
          </ActionLink>
        </div>
      </Page>
    )
  }

  if (me.isPending) {
    return (
      <Page>
        <PageHeading kicker="Profile" title="Your profile" />
        <div className="h-[148px] w-full max-w-[560px] animate-pulse rounded-panel border border-line bg-surface" />
      </Page>
    )
  }

  const hosted = upcoming(hosting.data)
  const going = upcoming(joined.data)

  return (
    <Page>
      <PageHeading
        kicker="Profile"
        title="Your profile"
        description="Who you are, and what is coming up next."
      />

      <Panel className="flex flex-wrap items-center gap-5">
        {me.data.avatarUrl ? (
          <img
            src={me.data.avatarUrl}
            alt=""
            className="size-16 rounded-full border border-line object-cover"
          />
        ) : (
          <span
            className="grid size-16 shrink-0 place-items-center rounded-full bg-lilac font-display text-[22px] font-extrabold text-text"
            aria-hidden="true"
          >
            {initials(me.data.name)}
          </span>
        )}

        <div className="min-w-0">
          <p className="m-0 font-display text-[26px] leading-tight font-extrabold tracking-[-0.03em]">
            {me.data.name}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-pill bg-tint px-3 py-1 text-[13px] font-semibold text-text">
              {hosting.data?.length ?? 0} hosted
            </span>
            <span className="rounded-pill bg-mint px-3 py-1 text-[13px] font-semibold text-text">
              {joined.data?.length ?? 0} joined
            </span>
          </div>
        </div>
      </Panel>

      <PlanList
        title="Hosting next"
        activities={hosted}
        empty="Nothing on your calendar. Make a plan and invite people along."
        action={
          <ActionLink to="/activities/new" variant="outline" size="sm">
            Create activity
          </ActionLink>
        }
      />

      <PlanList
        title="Going next"
        activities={going}
        empty="You haven't taken a spot on anything yet."
        action={
          <ActionLink to="/explore" variant="outline" size="sm">
            Explore meetups
          </ActionLink>
        }
      />

      <p className="mt-8 text-[14px] text-body">
        Want the full list, including cancelled plans?{' '}
        <ActionLink to="/me" variant="ghost" size="sm" className="px-2 py-1">
          My activities
        </ActionLink>
      </p>
    </Page>
  )
}
