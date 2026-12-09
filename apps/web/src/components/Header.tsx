import { Link, useRouterState } from '@tanstack/react-router'
import { Bell, Plus } from 'lucide-react'

import { cn } from '#/lib/utils'

import AuthButtons from './AuthButtons'

const navItems = [
  { to: '/explore', label: 'Explore' },
  { to: '/me', label: 'My activities' },
] as const

const navLink = 'relative flex h-12 items-center text-[14px] font-[650] no-underline lg:h-full'
const navActive =
  'text-text after:absolute after:inset-x-[3px] after:bottom-0 after:h-[3px] after:rounded-t-[4px] after:bg-primary after:content-[""]'

/** Landing and auth screens keep the marketing header, the product keeps the app one. */
function isPublicPath(pathname: string) {
  return pathname === '/' || pathname.startsWith('/sign-in') || pathname.startsWith('/sign-up')
}

export default function Header({ variant }: { variant?: 'app' | 'public' }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const resolved = variant ?? (isPublicPath(pathname) ? 'public' : 'app')

  return resolved === 'public' ? <PublicHeader /> : <AppHeader pathname={pathname} />
}

function Brand({ large = false }: { large?: boolean }) {
  return (
    <Link
      to="/"
      className="flex shrink-0 items-center gap-2.5 no-underline"
      aria-label="Cabss home"
    >
      <span
        className="relative block size-7 rotate-[-9deg] rounded-[10px_10px_10px_4px] bg-linear-to-br from-mint to-lilac"
        aria-hidden="true"
      >
        <span className="absolute top-[9px] left-[7px] size-[2px] rounded-full bg-text" />
        <span className="absolute top-[9px] right-[7px] size-[2px] rounded-full bg-text" />
      </span>
      <span
        className={cn(
          'font-display leading-none font-extrabold tracking-[-0.03em]',
          large ? 'text-[26px] sm:text-[28px]' : 'text-[24px] sm:text-[26px]',
        )}
      >
        cabss.
      </span>
    </Link>
  )
}

function AppHeader({ pathname }: { pathname: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex w-full max-w-[1180px] flex-wrap items-center gap-x-3 px-5 sm:px-8 lg:h-[72px] lg:flex-nowrap lg:items-stretch lg:gap-8">
        <Brand />

        <nav
          aria-label="Main navigation"
          className="order-3 -mx-5 flex w-[calc(100%+2.5rem)] items-stretch gap-5 overflow-x-auto px-5 whitespace-nowrap sm:-mx-8 sm:w-[calc(100%+4rem)] sm:px-8 lg:order-none lg:mx-0 lg:w-auto lg:overflow-visible lg:px-0"
        >
          {navItems.map((item) => {
            const active = pathname === item.to || pathname.startsWith(`${item.to}/`)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(navLink, active ? navActive : 'text-body hover:text-text')}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-2.5 lg:ml-0">
          <Link
            to="/notifications"
            aria-label="Notifications"
            className="grid size-11 place-items-center rounded-full border border-line bg-surface text-body no-underline transition-colors hover:bg-tint hover:text-text"
          >
            <Bell className="size-[18px]" aria-hidden="true" />
          </Link>

          <Link
            to="/activities/new"
            className="hidden min-h-11 items-center gap-2 rounded-pill bg-primary py-1.5 pr-[18px] pl-1.5 text-[14px] font-[650] text-primary-foreground no-underline transition duration-150 hover:brightness-[.92] active:scale-[.97] sm:inline-flex"
          >
            <span className="grid size-6 place-items-center rounded-full bg-mint text-text">
              <Plus className="size-3.5" aria-hidden="true" />
            </span>
            Create activity
          </Link>

          <AuthButtons />
        </div>
      </div>
    </header>
  )
}

function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex h-[72px] w-full max-w-[1180px] items-center gap-2 px-5 sm:gap-6 sm:px-8">
        <Brand large />

        <Link
          to="/explore"
          className="flex h-full shrink-0 items-center text-[14px] font-[650] whitespace-nowrap text-body no-underline transition-colors hover:text-text"
        >
          Explore
        </Link>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <AuthButtons />
        </div>
      </div>
    </header>
  )
}
