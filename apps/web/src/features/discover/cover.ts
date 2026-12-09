import type { CategorySlug } from '@cabs/contract'

/**
 * Category artwork from the design canvas. The contract has no image field, so
 * the cover is presentational only: several categories share the closest photo.
 */
const covers: Record<CategorySlug, string> = {
  running: '/covers/running.jpg',
  cycling: '/covers/cycling.jpg',
  football: '/covers/football.jpg',
  basketball: '/covers/football.jpg',
  badminton: '/covers/football.jpg',
  hiking: '/covers/hiking.jpg',
  camping: '/covers/hiking.jpg',
  concert: '/covers/concert.jpg',
  festival: '/covers/concert.jpg',
  boardgames: '/covers/boardgames.jpg',
  other: '/covers/boardgames.jpg',
}

export function coverFor(category: CategorySlug) {
  return covers[category]
}
