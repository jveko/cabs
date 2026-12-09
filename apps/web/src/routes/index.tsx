import { SignInButton, SignUpButton, Show } from '@clerk/tanstack-react-start'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'

import { ActionLink } from '#/components/action'
import { ActivityCard } from '#/components/activity-card'
import { ActivityList } from '#/components/activity-list'
import { SectionTitle } from '#/components/page'
import { CategoryRail } from '#/features/discover/category-rail'
import { categoryLabel, formatWhenShort, statusLine } from '#/features/discover/format'
import { isClerkConfigured } from '#/lib/clerk-config'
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
      <section className="hero-band overflow-hidden border-b border-line">
        <div className="mx-auto grid w-full max-w-[1180px] items-center lg:grid-cols-[1.02fr_1fr]">
          <div className="px-5 pt-8 pb-7 sm:px-8 sm:pt-16 lg:py-[80px]">
            {/* Mobile landing starts with the face sticker, not the phone mock. */}
            <span
              className="mb-5 grid size-[90px] -rotate-[10deg] place-items-center rounded-[16px_16px_16px_6px] border-2 border-ink bg-sun shadow-[3px_3px_0_var(--ink)] lg:hidden"
              aria-hidden="true"
            >
              <span className="face">
                <i className="absolute top-[32px] left-[18px] h-4 w-6 rounded-[50%] border-b-4 border-ink" />
              </span>
            </span>

            <h1 className="m-0 text-[53px] leading-[1.02] font-extrabold tracking-[-0.055em] lg:text-[clamp(44px,7.2vw,76px)]">
              Make a plan.
              <br />
              <span className="text-text lg:text-primary">Find your</span>
              <br />
              <span className="text-text lg:font-hero lg:text-primary lg:italic">people.</span>
            </h1>

            <p className="mt-4 mb-6 max-w-[365px] text-[16px] text-body sm:mt-5 sm:mb-8 sm:text-[18px]">
              <span className="lg:hidden">Find company for a run, a gig, or a hike near you.</span>
              <span className="hidden lg:inline">
                Find someone to run a 5K with, meet up before a gig, or get a group together for a
                sunrise hike.
              </span>
            </p>

            <ActionLink to="/explore" size="lg" className="w-full justify-center lg:w-auto">
              <span className="lg:hidden">Explore activities</span>
              <span className="hidden lg:inline">See what&apos;s on</span>
            </ActionLink>

            {isClerkConfigured ? (
              <Show when="signed-out">
                <div className="mt-3 flex items-center gap-6 lg:hidden">
                  <SignUpButton>
                    <button type="button" className="py-2 text-[14px] font-bold text-primary">
                      Sign up
                    </button>
                  </SignUpButton>
                  <SignInButton>
                    <button type="button" className="py-2 text-[14px] font-bold text-primary">
                      Sign in
                    </button>
                  </SignInButton>
                </div>
              </Show>
            ) : null}
          </div>

          <div className="relative hidden min-h-[420px] place-items-center px-5 pb-10 lg:grid lg:min-h-[560px]">
            <div
              className="pointer-events-none absolute top-[16%] left-[16%] hidden h-[330px] w-[330px] rotate-[-25deg] scale-x-[1.32] rounded-full border border-primary/20 lg:block"
              aria-hidden="true"
            />

            <div className="relative z-10 mt-6 w-[352px] rotate-[4deg] rounded-[44px] bg-ink p-[11px] shadow-[0_24px_54px_rgba(25,34,53,0.28)]">
              <div className="rounded-[34px] bg-surface px-4 py-5">
                <p className="m-0 font-display text-[28px] leading-none font-extrabold tracking-[-0.035em]">
                  cabss.
                </p>

                <div className="my-4 rounded-[18px] bg-tint px-4 py-4">
                  <p className="m-0 text-[12px] font-bold tracking-wide">JAKARTA</p>
                  <p className="m-0 text-[29px] leading-[1.05] font-extrabold tracking-[-0.035em]">
                    Coming up
                    <br />
                    this weekend
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  {upcoming.slice(0, 2).map((activity) => (
                    <div
                      key={activity.id}
                      className="rounded-[16px] border border-line bg-surface px-3.5 py-3"
                    >
                      <p className="m-0 text-[12px] font-bold text-primary">
                        {categoryLabel(activity.category)} · {statusLine(activity)}
                      </p>
                      <p className="m-0 text-[17px] leading-tight font-bold">{activity.title}</p>
                      <p className="m-0 text-[12px] text-body">
                        {formatWhenShort(activity.startsAt)} · {activity.locationName}
                      </p>
                      <p className="m-0 text-[12px] text-body">Organized by {activity.host.name}</p>
                    </div>
                  ))}
                  {upcoming.length === 0 ? (
                    <p className="m-0 rounded-[16px] border border-dashed border-line px-3 py-4 text-center text-[12px] text-body">
                      No plans yet. Be the first.
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div
              className="absolute bottom-[86px] left-[22px] z-20 hidden h-[120px] w-[120px] -rotate-[16deg] place-items-center rounded-full border-[3px] border-ink bg-sun shadow-[4px_4px_0_var(--ink)] sm:grid"
              aria-hidden="true"
            >
              <span className="face">
                <i className="absolute top-[32px] left-[18px] h-4 w-6 rounded-[50%] border-b-4 border-ink" />
              </span>
            </div>

            <div
              className="absolute right-[18px] bottom-[104px] z-20 hidden h-[68px] w-[104px] rotate-[14deg] place-items-center rounded-[12px] border-[3px] border-ink bg-sun shadow-[4px_4px_0_var(--ink)] sm:grid"
              aria-hidden="true"
            >
              <span className="face">
                <i className="absolute top-[32px] left-[18px] h-4 w-6 rounded-[50%] border-b-4 border-ink" />
              </span>
            </div>

            <p className="absolute top-[56px] left-[10px] z-20 hidden max-w-[172px] -rotate-[6deg] rounded-[18px] border border-line bg-surface p-3 text-[15px] leading-[1.25] font-bold shadow-panel sm:block">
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
          <SectionTitle className="mb-0">Find a meetup</SectionTitle>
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
