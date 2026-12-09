import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'

import { ActionLink } from '#/components/action'
import { ActivityCard } from '#/components/activity-card'
import { ActivityList } from '#/components/activity-list'
import { SectionTitle } from '#/components/page'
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
      <section className="border-b-2 border-ink">
        <div className="mx-auto grid w-full max-w-[1180px] lg:grid-cols-2">
          <div className="px-5 py-12 sm:px-8 sm:py-16 lg:py-[72px]">
            <h1 className="m-0 font-display text-[clamp(44px,7vw,88px)] leading-[0.96] font-black tracking-[-0.065em]">
              Make a plan.
              <br />
              <em className="text-purple">
                Find your
                <br />
                people.
              </em>
            </h1>
            <p className="mt-5 mb-8 max-w-[365px] text-[17px]">
              Find someone to run a 5K with, meet up before a gig, or get a group together for a
              sunrise hike.
            </p>
            <ActionLink to="/explore" size="lg">
              See what&apos;s on
            </ActionLink>
          </div>

          <div className="relative grid min-h-[430px] place-items-center overflow-hidden border-t-2 border-ink bg-pink lg:min-h-[594px] lg:border-t-0 lg:border-l-2">
            <div className="checker absolute inset-x-0 bottom-0 h-10" aria-hidden="true" />

            <div className="relative z-10 mt-6 w-[290px] rotate-[7deg] rounded-[34px] bg-ink p-[9px] shadow-[9px_9px_0_var(--ink)]">
              <div className="rounded-[26px] bg-paper px-3 py-4">
                <p className="m-0 font-display text-[28px] leading-none font-black italic">
                  cabss.
                </p>
                <div className="my-3 rounded-card border-2 border-ink bg-sun px-3 py-4">
                  <p className="m-0 text-[14px] font-bold tracking-wide">JAKARTA</p>
                  <p className="m-0 font-display text-[27px] leading-[1.05] font-black">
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
                      <p className="m-0 text-[12px] font-bold">
                        {categoryLabel(activity.category)} · {activity.participantCount} going
                      </p>
                      <p className="m-0 font-display text-[15px] font-extrabold">
                        {activity.title}
                      </p>
                      <p className="m-0 text-[12px] text-ink-soft">
                        {formatWhenShort(activity.startsAt)} · {activity.locationName}
                      </p>
                    </div>
                  ))}
                  {upcoming.length === 0 ? (
                    <p className="m-0 rounded-card border-2 border-dashed border-ink/40 px-3 py-4 text-center text-[13px]">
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

            <p className="absolute top-[70px] left-[26px] z-20 hidden max-w-[170px] -rotate-[9deg] rounded-card border-2 border-ink bg-cream p-3 font-display text-[17px] leading-tight font-extrabold shadow-[4px_4px_0_var(--ink)] sm:block">
              Easy 5K.
              <br />
              Coffee after?
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1180px] px-5 py-10 sm:px-8 sm:py-12">
        <div className="mb-1 flex flex-wrap items-end justify-between gap-3">
          <SectionTitle className="mb-0">Find a meetup</SectionTitle>
          <ActionLink to="/explore" variant="cream" size="sm">
            See all activities
          </ActionLink>
        </div>

        <ActivityList className="mt-5">
          {upcoming.map((activity) => (
            <li key={activity.id}>
              <ActivityCard activity={activity} />
            </li>
          ))}
        </ActivityList>

        {upcoming.length === 0 ? (
          <div className="rounded-card border-2 border-dashed border-ink/40 bg-cream/60 px-6 py-10 text-center">
            <p className="m-0 font-display text-[22px] font-black">No activities yet.</p>
            <p className="m-0 mt-1 mb-4 text-ink-soft">
              Nothing is on the calendar. Make the first plan.
            </p>
            <Link to="/activities/new" className="font-bold underline">
              Host an activity
            </Link>
          </div>
        ) : null}
      </section>
    </main>
  )
}
