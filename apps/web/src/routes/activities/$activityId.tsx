import { createFileRoute, Link } from '@tanstack/react-router'

import { ActionLink } from '#/components/action'
import { Page, PageHeading } from '#/components/page'
import { ActivityDetailView } from '#/features/discover/activity-detail-view'
import { orpc } from '#/orpc/client'

export const Route = createFileRoute('/activities/$activityId')({
  loader: async ({ context, params }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(
        orpc.activities.get.queryOptions({ input: { id: params.activityId } }),
      ),
      // The join/leave control depends on the viewer, so resolve it before the first paint.
      context.queryClient
        .ensureQueryData(orpc.me.get.queryOptions({ retry: false }))
        .catch(() => undefined),
    ])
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
      <div className="mb-6 h-4 w-40 animate-pulse rounded-pill bg-cream/80" />
      <div className="mb-8 h-12 w-2/3 animate-pulse rounded-card bg-cream/80" />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="h-[280px] animate-pulse rounded-card border-2 border-ink/20 bg-cream/70" />
        <div className="h-[220px] animate-pulse rounded-card border-2 border-ink/20 bg-cream/70" />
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
        <Link to="/" className="self-center text-[14px] font-bold underline">
          Back home
        </Link>
      </div>
    </Page>
  )
}
