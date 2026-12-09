import { CATEGORIES, type CategorySlug } from '@cabs/contract'
import { useNavigate } from '@tanstack/react-router'

import { cn } from '#/lib/utils'

/** Category chips; `All` clears the category filter. */
export function CategoryFilter({ active }: { active?: CategorySlug }) {
  const navigate = useNavigate({ from: '/explore' })

  function pick(category?: CategorySlug) {
    void navigate({ to: '/explore', search: (previous) => ({ ...previous, category }) })
  }

  const chip =
    'rounded-pill border px-3.5 py-2 text-[13px] font-semibold transition-colors duration-150'

  return (
    <div className="flex flex-wrap items-center gap-2" data-testid="category-filter">
      <button
        type="button"
        onClick={() => pick(undefined)}
        aria-pressed={!active}
        data-testid="category-all"
        className={cn(
          chip,
          active
            ? 'border-line bg-surface text-body hover:bg-tint hover:text-text'
            : 'border-primary bg-primary text-primary-foreground',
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
              chip,
              isActive
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-line bg-surface text-body hover:bg-tint hover:text-text',
            )}
          >
            {category.label}
          </button>
        )
      })}
    </div>
  )
}
