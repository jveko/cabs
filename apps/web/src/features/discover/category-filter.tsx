import { CATEGORIES, type CategorySlug } from '@cabs/contract'
import { useNavigate } from '@tanstack/react-router'

import { cn } from '#/lib/utils'

/** Category chips; `All` clears the category filter. */
export function CategoryFilter({ active }: { active?: CategorySlug }) {
  const navigate = useNavigate({ from: '/explore' })

  function pick(category?: CategorySlug) {
    void navigate({ to: '/explore', search: (previous) => ({ ...previous, category }) })
  }

  return (
    <div className="flex flex-wrap items-center gap-2" data-testid="category-filter">
      <button
        type="button"
        onClick={() => pick(undefined)}
        aria-pressed={!active}
        data-testid="category-all"
        className={cn(
          'rounded-pill border-2 border-ink px-3.5 py-1.5 text-[13px] font-bold transition-transform',
          active ? 'bg-cream hover:bg-pink' : 'bg-sun pop-sm',
        )}
      >
        All
      </button>

      {CATEGORIES.map((category) => {
        const isActive = active === category.slug
        return (
          <button
            key={category.slug}
            type="button"
            onClick={() => pick(category.slug)}
            aria-pressed={isActive}
            data-testid={`category-${category.slug}`}
            className={cn(
              'rounded-pill border-2 border-ink px-3.5 py-1.5 text-[13px] font-bold transition-transform',
              isActive ? 'bg-sun pop-sm' : 'bg-cream hover:bg-pink',
            )}
          >
            {category.label}
          </button>
        )
      })}
    </div>
  )
}
