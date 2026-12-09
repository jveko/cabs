import type { ComponentProps, ReactNode } from 'react'

import { cn } from '#/lib/utils'

const control =
  'w-full rounded-[12px] border-2 border-ink bg-cream px-3 py-2.5 text-[15px] text-ink ' +
  'placeholder:text-ink-soft/70 focus-visible:outline-3 focus-visible:outline-purple ' +
  'disabled:cursor-not-allowed disabled:opacity-60'

interface FieldProps {
  label: string
  hint?: string
  error?: string
  htmlFor?: string
  className?: string
  children: ReactNode
}

/** Label + control, the canvas' `Field` component. */
export function Field({ label, hint, error, htmlFor, className, children }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-sm font-bold">
        {label}
      </label>
      {children}
      {hint && !error ? <p className="m-0 text-[12px] text-ink-soft">{hint}</p> : null}
      {error ? (
        <p className="m-0 text-[12px] font-semibold text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function TextInput({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn(control, className)} {...props} />
}

export function TextArea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cn(control, 'min-h-[92px] resize-y', className)} {...props} />
}

export function SelectInput({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <select className={cn(control, 'appearance-none pr-8', className)} {...props}>
      {children}
    </select>
  )
}

export { control as controlClass }
