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

          <div className="relative hidden min-h-[420px] place-items-center px-5 lg:grid lg:min-h-[640px]">
            <div
              className="pointer-events-none absolute top-[16%] left-[16%] hidden h-[330px] w-[330px] rotate-[-25deg] scale-x-[1.32] rounded-full border border-primary/20 lg:block"
              aria-hidden="true"
            />

            <div className="relative z-10 w-[290px] rotate-[5deg] rounded-[34px] bg-ink p-[9px] shadow-[0_24px_54px_rgba(25,34,53,0.28)]">
              <div className="rounded-[26px] bg-canvas px-3 py-5">
                <p className="m-0 font-sans text-[28px] leading-none font-extrabold tracking-[-0.04em]">
                  cabss.
                </p>

                <div className="my-3 rounded-card border border-line bg-tint px-3 py-5">
                  <p className="m-0 text-[14px] font-bold">JAKARTA</p>
                  <p className="m-0 text-[28px] leading-[1.05] font-[750] tracking-[-0.04em]">
                    Coming up
                    <br />
                    this weekend
                  </p>
                </div>

                <div className="flex flex-col">
                  {upcoming.slice(0, 2).map((activity, index) => (
                    <div key={activity.id}>
                      {index > 0 ? <div className="h-2" /> : null}
                      <div className="rounded-card bg-surface p-5 shadow-[0_3px_9px_rgba(25,34,53,0.04)]">
                        <p className="m-0 text-[14px] font-semibold text-primary">
                          {categoryLabel(activity.category)} · {statusLine(activity)}
                        </p>
                        <p className="mt-2 mb-1 text-[18px] leading-tight font-[720] tracking-[-0.02em]">
                          {activity.title}
                        </p>
                        <p className="m-0 text-[14px] text-body">
                          {formatWhenShort(activity.startsAt)} · {activity.locationName}
                        </p>
                        <p className="m-0 text-[14px] text-body">
                          Organized by {activity.host.name}
                        </p>
                      </div>
                    </div>
                  ))}
                  {upcoming.length === 0 ? (
                    <p className="m-0 rounded-card border border-dashed border-line px-3 py-4 text-center text-[13px] text-body">
                      No plans yet. Be the first.
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div
              className="absolute bottom-[110px] left-[34px] z-20 hidden h-[101px] w-[101px] -rotate-[19deg] place-items-center rounded-full border-[3px] border-ink bg-sun shadow-[3px_3px_0_var(--ink)] sm:grid"
              aria-hidden="true"
            >
              <span className="face">
                <i className="absolute top-[32px] left-[18px] h-4 w-6 rounded-[50%] border-b-4 border-ink" />
              </span>
            </div>

            <div
              className="absolute right-[26px] bottom-[99px] z-20 hidden h-[76px] w-[115px] rotate-[15deg] place-items-center rounded-[12px] border-[3px] border-ink bg-sun shadow-[3px_3px_0_var(--ink)] sm:grid"
              aria-hidden="true"
            >
              <span className="face">
                <i className="absolute top-[32px] left-[18px] h-4 w-6 rounded-[50%] border-b-4 border-ink" />
              </span>
            </div>

            <p className="absolute top-[82px] left-[8px] z-20 hidden max-w-[170px] -rotate-[6deg] rounded-card border-2 border-ink bg-cream p-3 text-[14px] leading-tight font-extrabold shadow-[3px_3px_0_var(--ink)] sm:block">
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
