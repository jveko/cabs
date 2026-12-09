import { Link } from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '#/lib/utils'

type Variant = 'sun' | 'pink' | 'cream' | 'plain'
type Size = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-pill border-2 border-ink font-bold text-ink ' +
  'transition-[transform,background-color,box-shadow] duration-150 ' +
  'hover:-translate-x-0.5 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-50 ' +
  'active:translate-x-[3px] active:translate-y-[3px] active:shadow-none'

const variants: Record<Variant, string> = {
  sun: 'bg-sun pop-sm hover:bg-pink',
  pink: 'bg-pink pop-sm hover:bg-sun',
  cream: 'bg-cream pop-sm hover:bg-sun',
  plain: 'bg-transparent border-ink/0 hover:border-ink hover:bg-cream',
}

const sizes: Record<Size, string> = {
  sm: 'px-3.5 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-[15px]',
  lg: 'px-6 py-3 text-base',
}

export function actionClass(options: { variant?: Variant; size?: Size; className?: string } = {}) {
  const { variant = 'sun', size = 'md', className } = options
  return cn(base, variants[variant], sizes[size], className)
}

interface ActionLinkProps extends Omit<LinkProps, 'className' | 'children'> {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}

/** The chunky sun-coloured pill from the canvas' `Action` component. */
export function ActionLink({ variant, size, className, children, ...props }: ActionLinkProps) {
  return (
    <Link className={actionClass({ variant, size, className })} {...props}>
      {children}
    </Link>
  )
}

interface ActionAnchorProps extends Omit<ComponentProps<'a'>, 'className' | 'children'> {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}

export function ActionAnchor({ variant, size, className, children, ...props }: ActionAnchorProps) {
  return (
    <a className={actionClass({ variant, size, className })} {...props}>
      {children}
    </a>
  )
}

interface ActionButtonProps extends Omit<ComponentProps<'button'>, 'className' | 'children'> {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}

export function ActionButton({
  variant,
  size,
  className,
  children,
  type = 'button',
  ...props
}: ActionButtonProps) {
  return (
    <button type={type} className={actionClass({ variant, size, className })} {...props}>
      {children}
    </button>
  )
}
