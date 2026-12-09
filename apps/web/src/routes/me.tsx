import { createFileRoute } from '@tanstack/react-router'

import { Page, PageHeading } from '#/components/page'
import { hostingOptions, joinedOptions, MyActivities } from '#/features/host/my-activities'
import { requireSignedIn } from '#/lib/auth-guard'

export const Route = createFileRoute('/me')({
  beforeLoad: () => requireSignedIn(),
  loader: async ({ context }) => {
    // Signed-out visitors get the friendly panel below instead of a failed loader.
    await Promise.all([
      context.queryClient.ensureQueryData(hostingOptions).catch(() => undefined),
      context.queryClient.ensureQueryData(joinedOptions).catch(() => undefined),
    ])
  },
  head: () => ({
    meta: [{ title: 'My activities - cabss.' }],
  }),
  component: MyActivities,
  pendingComponent: MyActivitiesPending,
})

function MyActivitiesPending() {
  return (
    <Page>
      <PageHeading kicker="Your plans" title="My activities" />
      <div className="h-12 w-64 animate-pulse rounded-pill bg-tint" />
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="h-[300px] animate-pulse rounded-group border border-line bg-surface"
          />
        ))}
      </div>
    </Page>
  )
}
