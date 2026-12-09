import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'

import { ActionLink } from '#/components/action'
import { ActivityCard } from '#/components/activity-card'
import { ActivityList } from '#/components/activity-list'
import { SectionTitle } from '#/components/page'
import { CategoryRail } from '#/features/discover/category-rail'
import { categoryLabel, formatWhenShort } from '#/features/discover/format'
import { orpc } from '#/orpc/client'

const featured = orpc.activities.list.queryOptions({ input: { limit: 3, includeFull: true } })

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(featured),
  component: Home,
})

function Home() {
  const { data } = useSuspenseQuery(featured)
  const upcoming = data.items

  return (
    <main>
      <section className="mx-auto w-full max-w-[1180px] px-5 pt-8 sm:px-8 sm:pt-10">
        <div className="overflow-hidden rounded-panel border border-line bg-surface shadow-card lg:grid lg:grid-cols-[1.05fr_1fr]">
          <div className="px-6 py-10 sm:px-10 sm:py-14 lg:py-[76px]">
            <p className="m-0 mb-4 text-[12px] font-bold tracking-[0.14em] text-primary uppercase">
              Meetups in Jakarta
            </p>
            <h1 className="m-0 font-hero text-[clamp(42px,7vw,76px)] leading-[0.98] font-black tracking-[-0.045em]">
              Make a plan.
              <br />
              <em className="text-purple">
                Find your
                <br />
                people.
              </em>
            </h1>
            <p className="mt-5 mb-8 max-w-[380px] text-[16px] text-body">
              Find someone to run a 5K with, meet up before a gig, or get a group together for a
              sunrise hike.
            </p>
            <div className="flex flex-wrap gap-3">
              <ActionLink to="/explore" size="lg">
                See what&apos;s on
              </ActionLink>
              <ActionLink to="/activities/new" variant="outline" size="lg">
                Host an activity
              </ActionLink>
            </div>
          </div>

          <div className="relative grid min-h-[470px] place-items-center overflow-hidden bg-pink lg:min-h-[594px]">
            <div className="checker absolute inset-x-0 bottom-0 h-10" aria-hidden="true" />

            <div className="relative z-10 mt-6 w-[290px] rotate-[7deg] rounded-[34px] bg-ink p-[9px] shadow-[9px_9px_0_var(--ink)]">
              <div className="rounded-[26px] bg-paper px-3 py-4">
                <p className="m-0 font-grotesk text-[26px] leading-none font-black italic">
                  cabss.
                </p>
                <div className="my-3 rounded-card border-2 border-ink bg-sun px-3 py-4">
                  <p className="m-0 text-[13px] font-bold tracking-wide">JAKARTA</p>
                  <p className="m-0 font-grotesk text-[25px] leading-[1.05] font-black">
                    Coming up
                    <br />
                    this weekend
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  {upcoming.slice(0, 2).map((activity) => (
                    <div
                      key={activity.id}
                      className="rounded-card border-2 border-ink bg-cream px-3 py-2"
                    >
                      <p className="m-0 text-[11px] font-bold">
                        {categoryLabel(activity.category)} · {activity.participantCount} going
                      </p>
                      <p className="m-0 font-grotesk text-[14px] font-extrabold">
                        {activity.title}
                      </p>
                      <p className="m-0 text-[11px]">
                        {formatWhenShort(activity.startsAt)} · {activity.locationName}
                      </p>
                    </div>
                  ))}
                  {upcoming.length === 0 ? (
                    <p className="m-0 rounded-card border-2 border-dashed border-ink/40 px-3 py-4 text-center text-[12px]">
                      No plans yet. Be the first.
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div
              className="absolute bottom-[110px] left-[42px] z-20 hidden h-[101px] w-[101px] -rotate-[19deg] place-items-center rounded-full border-[3px] border-ink bg-sun shadow-[5px_5px_0_var(--ink)] sm:grid"
              aria-hidden="true"
            >
              <span className="face">
                <i className="absolute top-[32px] left-[18px] h-4 w-6 rounded-[50%] border-b-4 border-ink" />
              </span>
            </div>

            <div
              className="absolute right-[26px] bottom-[99px] z-20 hidden h-[76px] w-[115px] rotate-[15deg] place-items-center rounded-[12px] border-[3px] border-ink bg-sun shadow-[5px_5px_0_var(--ink)] sm:grid"
              aria-hidden="true"
            >
              <span className="face">
                <i className="absolute top-[32px] left-[18px] h-4 w-6 rounded-[50%] border-b-4 border-ink" />
              </span>
            </div>

            <p className="absolute top-[70px] left-[26px] z-20 hidden max-w-[170px] -rotate-[9deg] rounded-card border-2 border-ink bg-cream p-3 font-grotesk text-[16px] leading-tight font-extrabold shadow-[4px_4px_0_var(--ink)] sm:block">
              Easy 5K.
              <br />
              Coffee after?
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1180px] px-5 pt-8 sm:px-8">
        <CategoryRail />
      </section>

      <section className="mx-auto w-full max-w-[1180px] px-5 py-12 sm:px-8 sm:py-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="m-0 mb-1 text-[12px] font-bold tracking-[0.14em] text-primary uppercase">
              This week
            </p>
            <SectionTitle className="mb-0">Find a meetup</SectionTitle>
          </div>
          <ActionLink to="/explore" variant="outline" size="sm">
            See all activities
          </ActionLink>
        </div>

        <ActivityList>
          {upcoming.map((activity) => (
            <li key={activity.id}>
              <ActivityCard activity={activity} />
            </li>
          ))}
        </ActivityList>

        {upcoming.length === 0 ? (
          <div className="rounded-panel border border-dashed border-line bg-surface px-6 py-10 text-center">
            <p className="m-0 font-display text-[20px] font-extrabold">No activities yet.</p>
            <p className="m-0 mt-1 mb-4 text-body">
              Nothing is on the calendar. Make the first plan.
            </p>
            <Link to="/activities/new" className="font-bold text-primary underline">
              Host an activity
            </Link>
          </div>
        ) : null}
      </section>
    </main>
  )
}
