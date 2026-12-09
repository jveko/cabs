import { oc } from '@orpc/contract'
import * as z from 'zod'

import {
  ActivityDetailSchema,
  ActivityPageSchema,
  ActivitySchema,
  CategorySchema,
  CreateActivityInputSchema,
  IdInputSchema,
  JoinInputSchema,
  JoinRequestSchema,
  ListActivitiesInputSchema,
  ListRequestsInputSchema,
  MemberInputSchema,
  MeSchema,
  MyRequestSchema,
  PublicProfileSchema,
  SaveProfileInputSchema,
  UpdateActivityInputSchema,
} from './schemas'

/**
 * Typed errors shared by every procedure. Clients can narrow on `error.code`
 * via `isDefinedError(error)` from `@orpc/client`.
 *
 * Every procedure that needs a signed-in user also needs a complete profile, except
 * `me.saveProfile`: `UNAUTHORIZED` means "not signed in", and `PROFILE_INCOMPLETE` means
 * "signed in, but no profile yet". Send the user to the profile form for the latter.
 */
const base = oc.errors({
  UNAUTHORIZED: { message: 'Sign in required' },
  NOT_FOUND: { message: 'Not found' },
  FORBIDDEN: { message: 'Only the host can do this' },
  PROFILE_INCOMPLETE: { status: 409, message: 'Complete your profile first' },
})

const activityErrors = {
  ACTIVITY_FULL: { status: 409, message: 'This activity has no seats left' },
  ACTIVITY_CLOSED: { status: 409, message: 'This activity is cancelled or already happened' },
  ALREADY_JOINED: { status: 409, message: 'You already joined this activity' },
  NOT_JOINED: { status: 409, message: 'You have not joined this activity' },
  HOST_CANNOT_JOIN: { status: 409, message: 'Hosts are already part of their activity' },
  REQUEST_PENDING: { status: 409, message: 'You already requested to join this activity' },
  REQUEST_REJECTED: { status: 409, message: 'The host declined your request' },
  REQUEST_NOT_PENDING: { status: 409, message: 'This request was already decided' },
} as const

export const contract = {
  categories: {
    list: base
      .route({ method: 'GET', path: '/categories', tags: ['categories'] })
      .output(z.array(CategorySchema)),
  },
  activities: {
    list: base
      .route({ method: 'GET', path: '/activities', tags: ['activities'] })
      .input(ListActivitiesInputSchema)
      .output(ActivityPageSchema),
    get: base
      .route({ method: 'GET', path: '/activities/{id}', tags: ['activities'] })
      .input(IdInputSchema)
      .output(ActivityDetailSchema),
    create: base
      .route({ method: 'POST', path: '/activities', tags: ['activities'] })
      .input(CreateActivityInputSchema)
      .output(ActivitySchema),
    update: base
      .route({ method: 'PATCH', path: '/activities/{id}', tags: ['activities'] })
      .errors({ ACTIVITY_CLOSED: activityErrors.ACTIVITY_CLOSED })
      .input(UpdateActivityInputSchema)
      .output(ActivitySchema),
    cancel: base
      .route({ method: 'POST', path: '/activities/{id}/cancel', tags: ['activities'] })
      .errors({ ACTIVITY_CLOSED: activityErrors.ACTIVITY_CLOSED })
      .input(IdInputSchema)
      .output(ActivitySchema),
    /**
     * Sends a join request to the host. The user is not a participant until the host
     * approves it. Errors are checked in this order: NOT_FOUND, HOST_CANNOT_JOIN,
     * ACTIVITY_CLOSED, ALREADY_JOINED, REQUEST_PENDING, REQUEST_REJECTED, ACTIVITY_FULL.
     */
    join: base
      .route({ method: 'POST', path: '/activities/{id}/join', tags: ['activities'] })
      .errors({
        HOST_CANNOT_JOIN: activityErrors.HOST_CANNOT_JOIN,
        ACTIVITY_CLOSED: activityErrors.ACTIVITY_CLOSED,
        ALREADY_JOINED: activityErrors.ALREADY_JOINED,
        REQUEST_PENDING: activityErrors.REQUEST_PENDING,
        REQUEST_REJECTED: activityErrors.REQUEST_REJECTED,
        ACTIVITY_FULL: activityErrors.ACTIVITY_FULL,
      })
      .input(JoinInputSchema)
      .output(ActivityDetailSchema),
    /**
     * Withdraws a pending request, or leaves as a participant. Either way, the user can
     * request again afterwards.
     */
    leave: base
      .route({ method: 'POST', path: '/activities/{id}/leave', tags: ['activities'] })
      .errors({
        ACTIVITY_CLOSED: activityErrors.ACTIVITY_CLOSED,
        NOT_JOINED: activityErrors.NOT_JOINED,
      })
      .input(IdInputSchema)
      .output(ActivityDetailSchema),
    /** Host only. Lists the requests with the given status (default `pending`), oldest first. */
    requests: base
      .route({ method: 'GET', path: '/activities/{id}/requests', tags: ['join requests'] })
      .input(ListRequestsInputSchema)
      .output(z.array(JoinRequestSchema)),
    /** Host only. Admits the requester if a seat is still free; the seat check is atomic. */
    approve: base
      .route({
        method: 'POST',
        path: '/activities/{id}/requests/{userId}/approve',
        tags: ['join requests'],
      })
      .errors({
        ACTIVITY_CLOSED: activityErrors.ACTIVITY_CLOSED,
        REQUEST_NOT_PENDING: activityErrors.REQUEST_NOT_PENDING,
        ACTIVITY_FULL: activityErrors.ACTIVITY_FULL,
      })
      .input(MemberInputSchema)
      .output(JoinRequestSchema),
    /** Host only. The requester cannot request this activity again. */
    reject: base
      .route({
        method: 'POST',
        path: '/activities/{id}/requests/{userId}/reject',
        tags: ['join requests'],
      })
      .errors({
        ACTIVITY_CLOSED: activityErrors.ACTIVITY_CLOSED,
        REQUEST_NOT_PENDING: activityErrors.REQUEST_NOT_PENDING,
      })
      .input(MemberInputSchema)
      .output(JoinRequestSchema),
    /** Host only. Removes a participant, who then cannot request this activity again. */
    kick: base
      .route({
        method: 'POST',
        path: '/activities/{id}/participants/{userId}/kick',
        tags: ['join requests'],
      })
      .errors({
        ACTIVITY_CLOSED: activityErrors.ACTIVITY_CLOSED,
        NOT_JOINED: activityErrors.NOT_JOINED,
      })
      .input(MemberInputSchema)
      .output(ActivityDetailSchema),
  },
  me: {
    /** Throws PROFILE_INCOMPLETE until the user has saved a profile. */
    get: base.route({ method: 'GET', path: '/me', tags: ['me'] }).output(MeSchema),
    /** Creates the user on first save, updates the profile afterwards. Needs sign-in only. */
    saveProfile: base
      .route({ method: 'PUT', path: '/me', tags: ['me'] })
      .input(SaveProfileInputSchema)
      .output(MeSchema),
    activities: base
      .route({ method: 'GET', path: '/me/activities', tags: ['me'] })
      .input(z.object({ role: z.enum(['hosting', 'joined']) }))
      .output(z.array(ActivitySchema)),
    /** Pending and rejected requests, newest first. Approved ones are in `activities` (joined). */
    requests: base
      .route({ method: 'GET', path: '/me/requests', tags: ['me'] })
      .output(z.array(MyRequestSchema)),
  },
  users: {
    get: base
      .route({ method: 'GET', path: '/users/{id}', tags: ['users'] })
      .input(IdInputSchema)
      .output(PublicProfileSchema),
  },
}

export type Contract = typeof contract
