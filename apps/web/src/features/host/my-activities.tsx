import type { Activity } from '@cabs/contract'
import { isDefinedError } from '@orpc/client'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { ActionAnchor, ActionButton, ActionLink } from '#/components/action'
import { ActivityCard } from '#/components/activity-card'
import { ConfirmDialog } from '#/components/confirm-dialog'
import { Page, PageHeading } from '#/components/page'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import { orpc } from '#/orpc/client'

const hostingOptions = orpc.me.activities.queryOptions({
  input: { role: 'hosting' },
  retry: false,
})
const joinedOptions = orpc.me.activities.queryOptions({ input: { role: 'joined' }, retry: false })

function CancelActivityButton({ activity }: { activity: Activity }) {
  const queryClient = useQueryClient()
  const cancel = useMutation(
    orpc.activities.cancel.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: orpc.me.key() })
        void queryClient.invalidateQueries({ queryKey: orpc.activities.key() })
        toast.success(`${activity.title} is cancelled. Everyone who joined will be notified.`)
      },
      onError: (error) => {
        toast.error(
          isDefinedError(error) ? error.message : 'Could not cancel. Please try again in a moment.',
        )
      },
    }),
  )

  return (
    <ConfirmDialog
      title={`Cancel ${activity.title}?`}
      description="Everyone who joined will be notified that the meetup is cancelled. This cannot be undone."
      confirmLabel="Cancel activity"
      cancelLabel="Keep activity"
      pending={cancel.isPending}
      onConfirm={() => cancel.mutate({ id: activity.id })}
      trigger={
        <ActionButton
          variant="outline"
          size="sm"
          className="self-start"
          data-testid="cancel-button"
        >
          Cancel activity
        </ActionButton>
      }
    />
  )
}

function CardGrid({ activities, host }: { activities: Activity[]; host?: boolean }) {
  return (
    <ul className="m-0 grid list-none gap-5 p-0 pt-5 sm:grid-cols-2 lg:grid-cols-3">
      {activities.map((activity) => (
        <li key={activity.id} className="flex flex-col gap-3">
          <ActivityCard activity={activity} />
          {host ? <CancelActivityButton activity={activity} /> : null}
        </li>
      ))}
    </ul>
  )
}

function EmptyPanel({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action: React.ReactNode
}) {
  return (
    <div className="mt-5 rounded-panel border border-dashed border-line bg-surface px-6 py-10 text-center">
      <p className="m-0 font-display text-[20px] font-extrabold">{title}</p>
      <p className="m-0 mt-1 mb-4 text-[14px] text-body">{description}</p>
      {action}
    </div>
  )
}

function SignedOutPanel() {
  return (
    <div className="mt-5 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8">
      <p className="m-0 font-display text-[22px] font-extrabold">Sign in to see your activities.</p>
      <p className="m-0 mt-1 mb-5 text-[15px] text-body">
        Your hosted and joined plans live behind your account.
      </p>
      <div className="flex flex-wrap gap-3">
        <ActionAnchor href="/sign-in">Sign in</ActionAnchor>
        <ActionLink to="/explore" variant="outline">
          Explore meetups
        </ActionLink>
      </div>
    </div>
  )
}

export function MyActivities() {
  const hosting = useQuery(hostingOptions)
  const joined = useQuery(joinedOptions)
  const signedOut = hosting.isError || joined.isError
  const hostingList = hosting.data ?? []
  const joinedList = joined.data ?? []

  return (
    <Page>
      <PageHeading
        kicker="Your plans"
        title="My activities"
        description="See what you're joining and what you're organizing."
        actions={<ActionLink to="/activities/new">Create activity</ActionLink>}
      />

      {signedOut ? (
        <SignedOutPanel />
      ) : (
        <Tabs defaultValue="hosting" className="gap-2">
          <TabsList
            variant="default"
            className="h-auto w-fit gap-1 rounded-pill border border-line bg-surface p-1 shadow-card"
          >
            <TabsTrigger
              value="hosting"
              className="rounded-pill px-4 py-2 text-[13px] font-semibold text-body data-active:bg-text data-active:text-surface"
            >
              Organizing ({hostingList.length})
            </TabsTrigger>
            <TabsTrigger
              value="joined"
              className="rounded-pill px-4 py-2 text-[13px] font-semibold text-body data-active:bg-text data-active:text-surface"
            >
              Going ({joinedList.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="hosting" data-testid="my-hosting">
            {hostingList.length === 0 ? (
              <EmptyPanel
                title="Nothing on your calendar yet."
                description="Plan a run, a ride or a gig and invite people along."
                action={<ActionLink to="/activities/new">Create activity</ActionLink>}
              />
            ) : (
              <CardGrid activities={hostingList} host />
            )}
          </TabsContent>

          <TabsContent value="joined" data-testid="my-joined">
            {joinedList.length === 0 ? (
              <EmptyPanel
                title="You haven't joined anything yet."
                description="Find a plan that suits you and take a spot."
                action={<ActionLink to="/explore">Explore activities</ActionLink>}
              />
            ) : (
              <CardGrid activities={joinedList} />
            )}
          </TabsContent>
        </Tabs>
      )}
    </Page>
  )
}

export { hostingOptions, joinedOptions }
