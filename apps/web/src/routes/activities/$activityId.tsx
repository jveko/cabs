import { createFileRoute, Link } from '@tanstack/react-router'

import { ActionLink } from '#/components/action'
import { Page, PageHeading } from '#/components/page'
import { ActivityDetailView } from '#/features/discover/activity-detail-view'
import { orpc } from '#/orpc/client'

export const Route = createFileRoute('/activities/$activityId')({
  loader: async ({ context, params }) => {
    const activity = await context.queryClient.ensureQueryData(
      orpc.activities.get.queryOptions({ input: { id: params.activityId } }),
    )
    // The join/leave control depends on the viewer, so resolve it before the first paint.
    await context.queryClient
      .ensureQueryData(orpc.me.get.queryOptions({ retry: false }))
      .catch(() => undefined)
    return activity
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.title ?? 'Activity'} — cabss.` }],
  }),
  component: ActivityDetailRoute,
  pendingComponent: DetailPending,
  errorComponent: DetailError,
})

function ActivityDetailRoute() {
  const { activityId } = Route.useParams()
  return <ActivityDetailView activityId={activityId} />
}

function DetailPending() {
  return (
    <Page>
      <div className="mb-6 h-3 w-32 animate-pulse rounded-pill bg-tint" />
      <div className="mb-8 h-11 w-2/3 animate-pulse rounded-lg bg-tint" />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="h-[320px] animate-pulse rounded-panel border border-line bg-surface" />
        <div className="h-[240px] animate-pulse rounded-panel border border-line bg-surface" />
      </div>
    </Page>
  )
}

function DetailError({ error }: { error: unknown }) {
  const notFound = String((error as { code?: string } | null)?.code ?? '').includes('NOT_FOUND')

  return (
    <Page>
      <PageHeading
        kicker={notFound ? 'Not found' : 'Something went wrong'}
        title={notFound ? "This activity isn't here." : 'We could not load this activity.'}
        description={
          notFound
            ? 'It may have been cancelled or the link is wrong. Plenty of other plans are waiting.'
            : 'Try again in a moment, or head back to explore.'
        }
      />
      <div className="flex flex-wrap gap-3">
        <ActionLink to="/explore">Explore meetups</ActionLink>
        <Link to="/" className="self-center text-[14px] font-semibold text-body hover:text-text">
          Back home
        </Link>
      </div>
    </Page>
  )
}
