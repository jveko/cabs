import { Link } from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '#/lib/utils'

type Variant = 'primary' | 'dark' | 'outline' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-pill font-[650] text-nowrap no-underline ' +
  'transition-[filter,background-color,color,box-shadow,transform] duration-150 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ' +
  'active:scale-[.97] disabled:pointer-events-none disabled:opacity-50'

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-primary-foreground hover:brightness-[.92]',
  dark: 'bg-text text-surface hover:bg-primary',
  outline: 'border border-line bg-surface text-text hover:bg-tint',
  ghost: 'text-primary hover:bg-tint',
}

const sizes: Record<Size, string> = {
  sm: 'px-4 py-2.5 text-[13px]',
  md: 'px-5 py-3 text-[14px]',
  lg: 'px-6 py-3.5 text-[15px]',
}

export function actionClass(options: { variant?: Variant; size?: Size; className?: string } = {}) {
  const { variant = 'primary', size = 'md', className } = options
  return cn(base, variants[variant], sizes[size], className)
}

interface ActionLinkProps extends Omit<LinkProps, 'className' | 'children'> {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}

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
