import type { ComponentProps, ReactNode } from 'react'

import { cn } from '#/lib/utils'

const control =
  'w-full rounded-[12px] border border-line bg-surface px-3 py-3 text-[18px] text-text ' +
  'placeholder:text-body accent-primary ' +
  'focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary ' +
  'disabled:cursor-not-allowed disabled:opacity-60'

interface FieldProps {
  label: string
  hint?: string
  error?: string
  htmlFor?: string
  className?: string
  children: ReactNode
}

/** Label + control, matching the canvas `Field` component. */
export function Field({ label, hint, error, htmlFor, className, children }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={htmlFor} className="text-[14px] font-bold text-text">
        {label}
      </label>
      {children}
      {hint && !error ? <p className="m-0 text-[12px] text-body">{hint}</p> : null}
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
    <select className={cn(control, 'pr-8', className)} {...props}>
      {children}
    </select>
  )
}

export { control as controlClass }
