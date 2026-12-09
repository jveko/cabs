import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'

/** Page shell: one shared measure and rhythm so every screen lines up. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main
      className={cn(
        'mx-auto w-full max-w-[1180px] px-5 pt-10 pb-12 sm:px-8 sm:pt-14 sm:pb-16',
        className,
      )}
    >
      {children}
    </main>
  )
}

interface PageHeadingProps {
  title: string
  description?: ReactNode
  kicker?: string
  actions?: ReactNode
  className?: string
}

export function PageHeading({ title, description, kicker, actions, className }: PageHeadingProps) {
  return (
    <div className={cn('mb-8 flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="max-w-[46ch]">
        {kicker ? (
          <p className="m-0 mb-2 text-[12px] font-bold tracking-[0.16em] uppercase text-purple">
            {kicker}
          </p>
        ) : null}
        <h1 className="m-0 font-display text-[clamp(34px,5vw,52px)] leading-[1.02] font-black tracking-[-0.04em]">
          {title}
        </h1>
        {description ? <p className="m-0 mt-2 text-ink-soft">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  )
}

export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2
      className={cn(
        'm-0 mb-5 font-display text-[clamp(26px,3.4vw,34px)] font-black tracking-[-0.03em]',
        className,
      )}
    >
      {children}
    </h2>
  )
}

/** Cream panel with the canvas' fat border and hard shadow. */
export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-card border-2 border-ink bg-cream p-5 pop-sm sm:p-6', className)}>
      {children}
    </div>
  )
}
