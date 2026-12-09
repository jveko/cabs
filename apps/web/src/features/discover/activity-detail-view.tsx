import type { ActivityDetail } from '@cabs/contract'
import { isDefinedError } from '@orpc/client'
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner'

import { ActionAnchor, ActionButton, ActionLink } from '#/components/action'
import { ConfirmDialog } from '#/components/confirm-dialog'
import { Page, PageHeading, Panel } from '#/components/page'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import { orpc } from '#/orpc/client'
import { cn } from '#/lib/utils'

import { categoryLabel, formatWhenLong, seatsLabel, statusLine } from './format'

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function Person({ name, avatarUrl, tag }: { name: string; avatarUrl: string | null; tag: string }) {
  return (
    <li className="flex items-center gap-3">
      <Avatar size="sm" className="border-2 border-ink">
        <AvatarImage src={avatarUrl ?? undefined} alt="" />
        <AvatarFallback className="bg-sun text-[11px] font-bold">{initials(name)}</AvatarFallback>
      </Avatar>
      <span className="text-[15px] font-semibold">{name}</span>
      <span className="ml-auto rounded-pill border-2 border-ink bg-cream px-2 py-0.5 text-[11px] font-bold uppercase">
        {tag}
      </span>
    </li>
  )
}

function DetailRow({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-0.5 border-b border-ink/15 py-2.5 last:border-0 sm:grid-cols-[130px_1fr] sm:gap-3">
      <dt className="m-0 text-[12px] font-bold tracking-[0.12em] uppercase text-purple">{term}</dt>
      <dd className="m-0 text-[15px] font-medium">{children}</dd>
    </div>
  )
}

export function ActivityDetailView({ activityId }: { activityId: string }) {
  const queryClient = useQueryClient()
  const detailOptions = orpc.activities.get.queryOptions({ input: { id: activityId } })
  const { data: activity } = useSuspenseQuery(detailOptions)
  const me = useQuery(orpc.me.get.queryOptions({ retry: false }))

  const joined = activity.viewerHasJoined
  const closed = activity.status === 'cancelled' || activity.status === 'past'

  function absorb(detail: ActivityDetail, message: string) {
    queryClient.setQueryData(detailOptions.queryKey, detail)
    void queryClient.invalidateQueries({ queryKey: orpc.activities.key() })
    void queryClient.invalidateQueries({ queryKey: orpc.me.key() })
    toast.success(message)
  }

  const join = useMutation(
    orpc.activities.join.mutationOptions({
      onSuccess: (detail) => absorb(detail, `You're going to ${detail.title}`),
      onError: (error) => {
        toast.error(
          isDefinedError(error) ? error.message : 'Could not join. Please try again in a moment.',
        )
      },
    }),
  )

  const leave = useMutation(
    orpc.activities.leave.mutationOptions({
      onSuccess: (detail) => absorb(detail, 'You left the meetup. Your spot is open again.'),
      onError: (error) => {
        toast.error(
          isDefinedError(error) ? error.message : 'Could not leave. Please try again in a moment.',
        )
      },
    }),
  )

  const canJoin = me.data && !activity.viewerIsHost && !joined && activity.status === 'open'

  return (
    <Page>
      <Link
        to="/explore"
        className="mb-6 inline-block text-[13px] font-bold no-underline hover:underline"
      >
        ← Back to explore
      </Link>

      <PageHeading
        title={activity.title}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="rounded-pill border-2 border-ink bg-cream px-2.5 py-0.5 text-[12px] font-bold uppercase">
              {categoryLabel(activity.category)}
            </span>
            <span
              className={cn(
                'rounded-pill border-2 border-ink px-2.5 py-0.5 text-[12px] font-bold',
                activity.status === 'open' ? 'bg-sun' : 'bg-pink',
              )}
              data-testid="seats-left"
            >
              {statusLine(activity)}
            </span>
            {joined ? (
              <span className="rounded-pill border-2 border-ink bg-purple px-2.5 py-0.5 text-[12px] font-bold text-cream">
                You&apos;re going
              </span>
            ) : null}
          </span>
        }
      />

      {activity.status === 'cancelled' ? (
        <div className="mb-6 rounded-card border-2 border-ink bg-pink p-4 pop-sm">
          <p className="m-0 font-display text-[20px] font-black">This activity was cancelled.</p>
          <p className="m-0 mt-1 text-[14px]">
            The organizer called it off. Nothing else to do here — find another plan.
          </p>
        </div>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel>
          <dl className="m-0">
            <DetailRow term="Activity">{categoryLabel(activity.category)}</DetailRow>
            <DetailRow term="When">{formatWhenLong(activity.startsAt)}</DetailRow>
            <DetailRow term="Meeting point">{activity.locationName}</DetailRow>
            <DetailRow term="Spots">
              {activity.participantCount} of {activity.capacity} filled · {seatsLabel(activity)}
            </DetailRow>
          </dl>

          <div className="mt-5 border-t-2 border-dashed border-ink/20 pt-4">
            <h2 className="m-0 mb-2 font-display text-[18px] font-extrabold">What to know</h2>
            <p className="m-0 text-[15px] text-ink-soft">
              {activity.description.trim() || 'The organizer has not added extra details yet.'}
            </p>
          </div>
        </Panel>

        <Panel className="lg:sticky lg:top-28">
          <h2 className="m-0 font-display text-[22px] font-black">
            Organized by {activity.host.name}
          </h2>
          <p className="m-0 mt-1 mb-4 text-[14px] text-ink-soft">
            {activity.participantCount === 1
              ? 'No one has joined yet — you could be the first.'
              : `${activity.participantCount} people are in, including the host.`}
          </p>

          <ul className="m-0 flex list-none flex-col gap-2.5 p-0" data-testid="participant-list">
            <Person name={activity.host.name} avatarUrl={activity.host.avatarUrl} tag="Host" />
            {activity.participants.map((participant) => (
              <Person
                key={participant.user.id}
                name={participant.user.name}
                avatarUrl={participant.user.avatarUrl}
                tag="Going"
              />
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap gap-3 border-t-2 border-dashed border-ink/20 pt-4">
            {activity.viewerIsHost ? (
              <ActionLink to="/me" variant="cream">
                Manage activity
              </ActionLink>
            ) : null}

            {!activity.viewerIsHost && joined ? (
              <>
                <ConfirmDialog
                  title={`Leave ${activity.title}?`}
                  description="Your spot will open up for another participant."
                  confirmLabel="Leave activity"
                  cancelLabel="Keep my spot"
                  tone="danger"
                  pending={leave.isPending}
                  onConfirm={() => leave.mutate({ id: activity.id })}
                  trigger={
                    <ActionButton variant="pink" data-testid="leave-button">
                      Leave activity
                    </ActionButton>
                  }
                />
                <ActionLink to="/me" variant="cream">
                  My activities
                </ActionLink>
              </>
            ) : null}

            {!activity.viewerIsHost && !joined && !closed ? (
              canJoin ? (
                <ActionButton
                  onClick={() => join.mutate({ id: activity.id })}
                  disabled={join.isPending || activity.status === 'full'}
                  data-testid="join-button"
                >
                  {join.isPending
                    ? 'Joining…'
                    : activity.status === 'full'
                      ? 'All spots filled'
                      : 'Join activity'}
                </ActionButton>
              ) : (
                <ActionAnchor href="/sign-in">Sign in to join</ActionAnchor>
              )
            ) : null}

            {closed ? (
              <ActionLink to="/explore" variant="cream">
                Explore other meetups
              </ActionLink>
            ) : null}
          </div>
        </Panel>
      </div>
    </Page>
  )
}
