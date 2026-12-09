import type { Activity } from '@cabs/contract'
import { isDefinedError } from '@orpc/client'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner'

import { ActionAnchor, ActionButton, ActionLink } from '#/components/action'
import { ConfirmDialog } from '#/components/confirm-dialog'
import { Page, PageHeading } from '#/components/page'
import { formatDayChip, formatWhenShort } from '#/features/discover/format'
import { cn } from '#/lib/utils'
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
        <ActionButton variant="ghost" size="sm" data-testid="cancel-button">
          Cancel
        </ActionButton>
      }
    />
  )
}

function AgendaRow({ activity, host }: { activity: Activity; host: boolean }) {
  const closed = activity.status === 'cancelled' || activity.status === 'past'
  const line = `${formatWhenShort(activity.startsAt)} · ${activity.locationName}`

  return (
    <li className="flex items-center gap-2 border-t border-line">
      <Link
        to="/activities/$activityId"
        params={{ activityId: activity.id }}
        className="flex min-w-0 flex-1 items-center justify-between gap-4 py-5 no-underline"
      >
        <span className="min-w-0">
          <strong
            className={cn(
              'block truncate text-[16px] font-bold',
              closed ? 'text-body' : 'text-text',
            )}
          >
            {activity.title}
          </strong>
          <small className="mt-1 block truncate text-[14px] text-body">
            {activity.status === 'cancelled' ? `${line} · Cancelled` : line}
          </small>
        </span>
        <span className="shrink-0 text-[22px] leading-none text-primary" aria-hidden="true">
          ›
        </span>
      </Link>
      {host ? <CancelActivityButton activity={activity} /> : null}
    </li>
  )
}

interface AgendaPanelProps {
  title: string
  tone: 'mint' | 'lilac'
  testId: string
  activities: Activity[]
  host?: boolean
  action?: React.ReactNode
}

/** One agenda panel of the canvas /me screen: date chip, rows, then the action. */
function AgendaPanel({ title, tone, testId, activities, host = false, action }: AgendaPanelProps) {
  const next = activities[0]

  return (
    <section
      data-testid={testId}
      className={cn(
        'min-w-0 rounded-panel border border-line p-5 shadow-panel sm:px-[23px] sm:py-5',
        tone === 'mint'
          ? 'border-t-4 border-t-mint bg-[linear-gradient(145deg,var(--surface),var(--mint))]'
          : 'border-t-4 border-t-lilac',
      )}
    >
      <div className="flex items-baseline gap-2">
        <h2 className="m-0">{title}</h2>
        <span className="text-[13px] font-semibold text-body">{activities.length}</span>
      </div>

      {next ? (
        <p className="m-0 mt-4">
          <span className="inline-grid min-h-[45px] min-w-[54px] place-items-center rounded-xl bg-tint px-3 py-[5px] text-[11px] font-[750] tracking-[0.08em]">
            {formatDayChip(next.startsAt)}
          </span>
        </p>
      ) : null}

      {activities.length === 0 ? (
        <p className="m-0 mt-3 text-[14px] text-body">
          {host
            ? 'Nothing on your calendar yet. Plan a run, a ride or a gig and invite people along.'
            : "You haven't joined anything yet. Find a plan that suits you and take a spot."}
        </p>
      ) : (
        <ul className="m-0 mt-3 list-none p-0">
          {activities.map((activity) => (
            <AgendaRow key={activity.id} activity={activity} host={host} />
          ))}
        </ul>
      )}

      {action ? <div className="mt-5 flex flex-wrap gap-3">{action}</div> : null}
    </section>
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
      />

      {signedOut ? (
        <SignedOutPanel />
      ) : (
        <div className="grid items-start gap-6 min-[900px]:grid-cols-2">
          <AgendaPanel
            title="Going"
            tone="mint"
            testId="my-joined"
            activities={joinedList}
            action={
              <ActionLink to="/explore" variant="ghost">
                Explore activities
              </ActionLink>
            }
          />

          <AgendaPanel
            title="Organizing"
            tone="lilac"
            testId="my-hosting"
            activities={hostingList}
            host
            action={<ActionLink to="/activities/new">Create activity</ActionLink>}
          />
        </div>
      )}
    </Page>
  )
}

export { hostingOptions, joinedOptions }
