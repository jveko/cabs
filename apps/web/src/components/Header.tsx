import { Link } from '@tanstack/react-router'
import { Bell, Plus } from 'lucide-react'

import AuthButtons from './AuthButtons'

const navItems = [
  { to: '/explore', label: 'Explore' },
  { to: '/me', label: 'My activities' },
] as const

export default function Header() {
  return (
    <header className="header-wash sticky top-0 z-40">
      <div className="mx-auto flex min-h-[78px] w-full max-w-[1180px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3 sm:px-8 lg:flex-nowrap lg:py-0">
        <Link to="/" className="flex items-center gap-2.5 no-underline" aria-label="Cabss home">
          <span
            className="relative block size-7 rotate-[-9deg] rounded-[10px_10px_10px_4px] bg-linear-to-br from-mint to-lilac"
            aria-hidden="true"
          >
            <span className="absolute top-[9px] left-[7px] size-[2px] rounded-full bg-text" />
            <span className="absolute top-[9px] right-[7px] size-[2px] rounded-full bg-text" />
          </span>
          <span className="font-display text-[24px] leading-none font-extrabold tracking-[-0.07em]">
            cabss.
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="nav-pill order-3 flex w-full items-center gap-[3px] overflow-x-auto rounded-pill p-[5px] whitespace-nowrap lg:order-none lg:w-auto lg:overflow-visible"
        >
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-pill px-[13px] py-[9px] text-[13px] font-semibold text-body no-underline transition-colors hover:text-text"
              activeProps={{
                className:
                  'rounded-pill bg-text px-[13px] py-[9px] text-[13px] font-semibold text-surface no-underline transition-colors hover:text-surface',
              }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            to="/notifications"
            aria-label="Notifications"
            className="grid size-11 place-items-center rounded-full border border-line bg-surface text-body no-underline transition-colors hover:bg-tint hover:text-text"
          >
            <Bell className="size-[18px]" aria-hidden="true" />
          </Link>

          <Link
            to="/activities/new"
            className="hidden items-center gap-2 rounded-pill bg-text py-[7px] pr-4 pl-[7px] text-[13px] font-bold text-surface no-underline transition-colors hover:bg-primary sm:inline-flex"
          >
            <span className="grid size-6 place-items-center rounded-full bg-mint text-text">
              <Plus className="size-3.5" aria-hidden="true" />
            </span>
            Create activity
          </Link>

          <Link
            to="/profile"
            className="rounded-pill border border-line bg-surface px-3 py-2 text-[13px] font-semibold no-underline transition-colors hover:bg-tint"
          >
            <AuthButtons />
          </Link>
        </div>
      </div>
    </header>
  )
}
