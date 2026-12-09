import { createFileRoute } from '@tanstack/react-router'
import { Bell } from 'lucide-react'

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

      <Panel className="px-6 py-14 text-center sm:px-10">
        <span
          className="mx-auto mb-5 grid size-14 place-items-center rounded-full bg-tint text-primary"
          aria-hidden="true"
        >
          <Bell className="size-6" />
        </span>

        <p className="m-0 font-display text-[24px] font-extrabold tracking-[-0.02em]">
          No updates yet.
        </p>
        <p className="mx-auto mt-2 mb-6 max-w-[46ch] text-[15px] text-body">
          Meeting point changes and cancellations will show up here. Until then, make a plan.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <ActionLink to="/explore">Explore meetups</ActionLink>
          <ActionLink to="/me" variant="outline">
            My activities
          </ActionLink>
        </div>
      </Panel>
    </Page>
  )
}
