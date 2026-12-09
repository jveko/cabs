import { os } from './base'
import { activitiesRouter } from './procedures/activities'
import { categories } from './procedures/categories'
import { me } from './procedures/me'
import { users } from './procedures/users'

export const router = os.router({
  categories,
  activities: activitiesRouter,
  me,
  users,
})

export type Router = typeof router
