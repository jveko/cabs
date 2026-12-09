import { Link } from '@tanstack/react-router'

import { ActionLink } from './action'
import AuthButtons from './AuthButtons'

const navItems = [
  { to: '/explore', label: 'Explore' },
  { to: '/me', label: 'My activities' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/profile', label: 'Profile' },
] as const

const activeClass = 'decoration-purple decoration-2 underline-offset-[7px] underline'

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[1180px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3 sm:px-8 md:h-[82px] md:flex-nowrap md:py-0">
        <Link to="/" className="font-display text-[30px] leading-none font-black italic">
          cabss.
        </Link>

        <nav
          aria-label="Main navigation"
          className="order-3 flex w-full items-center gap-x-5 gap-y-1 overflow-x-auto text-[14px] font-semibold whitespace-nowrap md:order-none md:w-auto md:overflow-visible"
        >
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="py-1 text-ink-soft no-underline transition-colors hover:text-ink"
              activeProps={{ className: `text-ink ${activeClass}` }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ActionLink to="/activities/new" size="sm" className="hidden sm:inline-flex">
            Create activity
          </ActionLink>
          <AuthButtons />
        </div>
      </div>
    </header>
  )
}
