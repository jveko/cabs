import { os } from './base'
import { activitiesRouter } from './procedures/activities'
import { categories } from './procedures/categories'
import { me } from './procedures/me'

export const router = os.router({
  categories,
  activities: activitiesRouter,
  me,
})

export type Router = typeof router
