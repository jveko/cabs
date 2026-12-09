import type { CategorySlug } from '@cabs/contract'
import { Link } from '@tanstack/react-router'
import { Coffee, Dices, Footprints, Mountain, Music } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface RailItem {
  label: string
  slug: CategorySlug
  icon: LucideIcon
  tone: string
}

/** The five shortcuts under the landing hero, in the canvas order. */
const items: RailItem[] = [
  { label: 'Running', slug: 'running', icon: Footprints, tone: 'bg-lilac' },
  { label: 'Live music', slug: 'concert', icon: Music, tone: 'bg-mint' },
  { label: 'Hiking', slug: 'hiking', icon: Mountain, tone: 'bg-peach' },
  { label: 'Coffee', slug: 'other', icon: Coffee, tone: 'bg-tint' },
  { label: 'Board games', slug: 'boardgames', icon: Dices, tone: 'bg-sun' },
]

export function CategoryRail() {
  return (
    <ul aria-label="Browse by category" className="m-0 flex list-none flex-wrap gap-3 p-0">
      {items.map(({ label, slug, icon: Icon, tone }) => (
        <li key={slug}>
          <Link
            to="/explore"
            search={{ category: slug }}
            className="inline-flex min-h-11 items-center gap-2.5 rounded-pill border border-line bg-surface py-[7px] pr-[18px] pl-[7px] text-[14px] font-[650] text-text no-underline transition duration-150 hover:-translate-y-0.5 hover:border-primary hover:shadow-[0_8px_20px_rgba(25,34,53,0.08)] active:scale-[.98]"
          >
            <span
              className={`grid size-[34px] place-items-center rounded-full ${tone}`}
              aria-hidden="true"
            >
              <Icon className="size-5" />
            </span>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  )
}
