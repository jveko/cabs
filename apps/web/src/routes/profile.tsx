import type { Activity } from '@cabs/contract'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

import { ActionAnchor, ActionLink } from '#/components/action'
import { ActivityCard } from '#/components/activity-card'
import { Page, PageHeading, Panel, SectionTitle } from '#/components/page'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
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

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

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
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionTitle className="mb-0">{title}</SectionTitle>
        {action}
      </div>

      {activities.length === 0 ? (
        <p className="m-0 mt-4 rounded-card border-2 border-dashed border-ink/40 bg-cream/60 px-5 py-8 text-center text-[15px] text-ink-soft">
          {empty}
        </p>
      ) : (
        <ul className="m-0 mt-5 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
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
          <ActionLink to="/explore" variant="cream">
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
        <div className="h-[140px] w-full max-w-[520px] animate-pulse rounded-card border-2 border-ink/20 bg-cream/70" />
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

      <Panel className="flex flex-wrap items-center gap-5 bg-pink">
        <Avatar className="size-20 border-[3px] border-ink shadow-[4px_4px_0_var(--ink)]">
          <AvatarImage src={me.data.avatarUrl ?? undefined} alt="" />
          <AvatarFallback className="bg-sun font-display text-[28px] font-black">
            {initials(me.data.name)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <p className="m-0 font-display text-[clamp(26px,4vw,36px)] leading-tight font-black">
            {me.data.name}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-pill border-2 border-ink bg-cream px-3 py-1 text-[13px] font-bold">
              {hosting.data?.length ?? 0} hosted
            </span>
            <span className="rounded-pill border-2 border-ink bg-cream px-3 py-1 text-[13px] font-bold">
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
          <ActionLink to="/activities/new" variant="cream" size="sm">
            Create activity
          </ActionLink>
        }
      />

      <PlanList
        title="Going next"
        activities={going}
        empty="You haven't taken a spot on anything yet."
        action={
          <ActionLink to="/explore" variant="cream" size="sm">
            Explore meetups
          </ActionLink>
        }
      />

      <p className="mt-8 text-[14px] text-ink-soft">
        Want the full list, including cancelled plans?{' '}
        <ActionLink to="/me" variant="plain" size="sm" className="px-2 py-1">
          My activities
        </ActionLink>
      </p>
    </Page>
  )
}
