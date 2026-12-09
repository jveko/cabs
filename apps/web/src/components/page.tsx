import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'

/** Page shell: one shared measure and rhythm so every screen lines up. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main
      className={cn(
        'mx-auto w-full max-w-[1180px] px-5 pt-10 pb-14 sm:px-8 sm:pt-12 sm:pb-16',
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
  titleClassName?: string
}

export function PageHeading({
  title,
  description,
  kicker,
  actions,
  className,
  titleClassName,
}: PageHeadingProps) {
  return (
    <div className={cn('mb-8 flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="max-w-[700px]">
        {kicker ? (
          <p className="m-0 mb-2 text-[12px] font-bold tracking-[0.14em] text-primary uppercase">
            {kicker}
          </p>
        ) : null}
        <h1 className={cn('m-0 text-[clamp(32px,6vw,48px)]', titleClassName)}>{title}</h1>
        {description ? <p className="m-0 mt-3 text-[15px] text-body">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  )
}

export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn('m-0 mb-4', className)}>{children}</h2>
}

/** White surface with a hairline border and a soft shadow. */
export function Panel({
  children,
  className,
  id,
}: {
  children: ReactNode
  className?: string
  id?: string
}) {
  return (
    <div
      id={id}
      className={cn(
        'rounded-panel border border-line bg-surface p-5 shadow-panel sm:p-6',
        className,
      )}
    >
      {children}
    </div>
  )
}
