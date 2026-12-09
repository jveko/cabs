import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'

/** Grid of activity cards; the test id is part of the agreed QA contract. */
export function ActivityList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ul
      className={cn('m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3', className)}
      data-testid="activity-list"
    >
      {children}
    </ul>
  )
}
