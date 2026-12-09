import { CATEGORIES } from '@cabs/contract'

import { os } from '../base'

export const categories = os.categories.router({
  list: os.categories.list.handler(() => [...CATEGORIES]),
})
