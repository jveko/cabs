import { oc } from '@orpc/contract'
import * as z from 'zod'

import {
  ActivityDetailSchema,
  ActivityPageSchema,
  ActivitySchema,
  CategorySchema,
  CreateActivityInputSchema,
  IdInputSchema,
  ListActivitiesInputSchema,
  UpdateActivityInputSchema,
  UserSchema,
} from './schemas'

/**
 * Typed errors shared by every procedure. Clients can narrow on `error.code`
 * via `isDefinedError(error)` from `@orpc/client`.
 */
const base = oc.errors({
  UNAUTHORIZED: { message: 'Sign in required' },
  NOT_FOUND: { message: 'Not found' },
  FORBIDDEN: { message: 'Only the host can do this' },
})

const activityErrors = {
  ACTIVITY_FULL: { status: 409, message: 'This activity has no seats left' },
  ACTIVITY_CLOSED: { status: 409, message: 'This activity is cancelled or already happened' },
  ALREADY_JOINED: { status: 409, message: 'You already joined this activity' },
  NOT_JOINED: { status: 409, message: 'You have not joined this activity' },
  HOST_CANNOT_JOIN: { status: 409, message: 'Hosts are already part of their activity' },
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
    join: base
      .route({ method: 'POST', path: '/activities/{id}/join', tags: ['activities'] })
      .errors({
        ACTIVITY_FULL: activityErrors.ACTIVITY_FULL,
        ACTIVITY_CLOSED: activityErrors.ACTIVITY_CLOSED,
        ALREADY_JOINED: activityErrors.ALREADY_JOINED,
        HOST_CANNOT_JOIN: activityErrors.HOST_CANNOT_JOIN,
      })
      .input(IdInputSchema)
      .output(ActivityDetailSchema),
    leave: base
      .route({ method: 'POST', path: '/activities/{id}/leave', tags: ['activities'] })
      .errors({
        ACTIVITY_CLOSED: activityErrors.ACTIVITY_CLOSED,
        NOT_JOINED: activityErrors.NOT_JOINED,
      })
      .input(IdInputSchema)
      .output(ActivityDetailSchema),
  },
  me: {
    get: base.route({ method: 'GET', path: '/me', tags: ['me'] }).output(UserSchema),
    activities: base
      .route({ method: 'GET', path: '/me/activities', tags: ['me'] })
      .input(z.object({ role: z.enum(['hosting', 'joined']) }))
      .output(z.array(ActivitySchema)),
  },
}

export type Contract = typeof contract
