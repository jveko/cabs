import { createFileRoute } from '@tanstack/react-router'

import { ActionLink } from '#/components/action'
import { Page, PageHeading, Panel } from '#/components/page'

export const Route = createFileRoute('/notifications')({
  head: () => ({
    meta: [{ title: 'Notifications — cabss.' }],
  }),
  component: Notifications,
})

function Notifications() {
  return (
    <Page>
      <PageHeading
        kicker="Inbox"
        title="Notifications"
        description="Updates about the plans you host or join."
      />

      <Panel className="relative overflow-hidden">
        <div className="checker absolute inset-x-0 top-0 h-2.5" aria-hidden="true" />

        <div className="mx-auto max-w-[46ch] py-10 text-center sm:py-14">
          <span
            className="mx-auto mb-5 grid h-[74px] w-[74px] -rotate-6 place-items-center rounded-full border-[3px] border-ink bg-sun shadow-[4px_4px_0_var(--ink)]"
            aria-hidden="true"
          >
            <span className="face" />
          </span>

          <p className="m-0 font-display text-[28px] leading-tight font-black">No updates yet.</p>
          <p className="m-0 mt-2 text-[15px] text-ink-soft">
            Meeting point changes and cancellations will show up here. Until then, make a plan.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ActionLink to="/explore">Explore meetups</ActionLink>
            <ActionLink to="/me" variant="cream">
              My activities
            </ActionLink>
          </div>
        </div>
      </Panel>
    </Page>
  )
}
