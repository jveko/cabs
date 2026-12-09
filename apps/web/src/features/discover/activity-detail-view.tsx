import type { ActivityDetail } from '@cabs/contract'
import { isDefinedError } from '@orpc/client'
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner'

import { ActionAnchor, ActionButton, ActionLink } from '#/components/action'
import { ConfirmDialog } from '#/components/confirm-dialog'
import { Page, Panel } from '#/components/page'
import { Person } from '#/components/person'
import { coverFor } from '#/features/discover/cover'
import { categoryLabel, formatWhenLong, seatsLabel, statusLine } from '#/features/discover/format'
import { cn } from '#/lib/utils'
import { orpc } from '#/orpc/client'

function DetailRow({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="m-0 text-[14px] font-bold text-body">{term}</dt>
      <dd className="m-0 text-[15px] text-text">{children}</dd>
    </div>
  )
}

function Banner({
  tone,
  title,
  children,
}: {
  tone: 'mint' | 'peach' | 'tint'
  title: string
  children: React.ReactNode
}) {
  const tones = {
    mint: 'bg-mint',
    peach: 'bg-peach',
    tint: 'bg-tint',
  } as const

  return (
    <div className={cn('mb-6 rounded-panel border border-line p-4 sm:p-5', tones[tone])}>
      <p className="m-0 font-display text-[17px] font-extrabold">{title}</p>
      <p className="m-0 mt-1 text-[14px] text-body">{children}</p>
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
  const full = activity.status === 'full'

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

  const canJoin = !activity.viewerIsHost && !joined && (activity.status === 'open' || full)

  return (
    <Page>
      <Link
        to="/explore"
        className="mb-5 inline-block text-[13px] font-semibold text-body no-underline hover:text-primary"
      >
        ← Back to explore
      </Link>

      <div className="relative mb-6 flex min-h-[229px] flex-col justify-end overflow-hidden rounded-[26px]">
        <img
          src={coverFor(activity.category)}
          alt=""
          className={cn(
            'absolute inset-0 size-full object-cover [object-position:center_37%]',
            closed && 'opacity-70 grayscale',
          )}
        />
        <span
          className="absolute inset-0 bg-[linear-gradient(0deg,rgba(25,34,53,0.92),transparent_88%)]"
          aria-hidden="true"
        />

        <div className="relative px-[22px] py-6 sm:px-7 sm:py-[26px]">
          <h1 className="m-0 text-[clamp(30px,5vw,44px)] text-surface">{activity.title}</h1>
          <p className="m-0 mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[14px] text-surface/85">
            <span>{categoryLabel(activity.category)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-surface" data-testid="seats-left">
              {statusLine(activity)}
            </span>
            {joined ? (
              <span className="rounded-pill bg-mint px-2.5 py-1 text-[12px] font-bold text-text">
                You&apos;re going
              </span>
            ) : null}
            {activity.viewerIsHost ? (
              <span className="rounded-pill bg-tint px-2.5 py-1 text-[12px] font-bold text-text">
                You&apos;re hosting
              </span>
            ) : null}
          </p>
        </div>
      </div>

      {activity.status === 'cancelled' ? (
        <Banner tone="peach" title="This activity was cancelled">
          The organizer called it off. Nothing else to do here — find another plan.
        </Banner>
      ) : null}

      {full && !joined ? (
        <Banner tone="tint" title="All spots filled">
          Every seat is taken. Join another group, or host a plan of your own.
        </Banner>
      ) : null}

      {joined ? (
        <Banner tone="mint" title="You're on the list">
          Your spot is saved. Meeting point changes show up in notifications.
        </Banner>
      ) : null}

      <div className="grid items-start gap-[18px] lg:grid-cols-[1.3fr_1fr]">
        <Panel className="p-5 sm:px-[23px] sm:py-5">
          <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-3">
            <DetailRow term="Activity">{categoryLabel(activity.category)}</DetailRow>
            <DetailRow term="When">{formatWhenLong(activity.startsAt)}</DetailRow>
            <DetailRow term="Meeting point">{activity.locationName}</DetailRow>
            <DetailRow term="Spots">
              {activity.participantCount} of {activity.capacity} filled
              {activity.status === 'open' ? ` · ${seatsLabel(activity)}` : ''}
            </DetailRow>
          </dl>

          <div className="mt-5 border-t border-line pt-4">
            <h2 className="m-0 mb-2 text-[17px]">What to know</h2>
            <p className="m-0 text-[14px] text-body">
              {activity.description.trim() || 'The organizer has not added extra details yet.'}
            </p>
          </div>
        </Panel>

        <Panel className="p-5 sm:px-[23px] sm:py-5 lg:sticky lg:top-28">
          <h2 className="m-0 text-[23px] font-[720]">Who&apos;s going</h2>
          <p className="m-0 mt-1 mb-4 text-[13px] text-body">
            {activity.participantCount === 1
              ? 'No one has joined yet — you could be the first.'
              : `${activity.participantCount} people are in, including the organizer.`}
          </p>

          <ul
            className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(130px,1fr))]"
            data-testid="participant-list"
          >
            <li>
              <Person name={activity.host.name} tag="Organizer" tone="mint" />
            </li>
            {activity.participants.map((participant, index) => (
              <li key={participant.user.id}>
                <Person
                  name={participant.user.name}
                  tag="Going"
                  tone={index % 2 === 0 ? 'lilac' : 'peach'}
                />
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap gap-3 border-t border-line pt-4">
            {activity.viewerIsHost ? (
              <ActionLink to="/me" variant="outline">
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
                  pending={leave.isPending}
                  onConfirm={() => leave.mutate({ id: activity.id })}
                  trigger={
                    <ActionButton variant="outline" data-testid="leave-button">
                      Leave activity
                    </ActionButton>
                  }
                />
                <ActionLink to="/me" variant="ghost">
                  My activities
                </ActionLink>
              </>
            ) : null}

            {!activity.viewerIsHost && !joined && !closed ? (
              canJoin ? (
                me.data ? (
                  <ActionButton
                    onClick={() => join.mutate({ id: activity.id })}
                    disabled={join.isPending || full}
                    data-testid="join-button"
                  >
                    {join.isPending ? 'Joining…' : full ? 'All spots filled' : 'Join activity'}
                  </ActionButton>
                ) : (
                  <ActionAnchor href="/sign-in">Sign in to join</ActionAnchor>
                )
              ) : null
            ) : null}

            {closed ? (
              <ActionLink to="/explore" variant="outline">
                Explore other meetups
              </ActionLink>
            ) : null}
          </div>
        </Panel>
      </div>
    </Page>
  )
}
