import { AlertDialog } from '@base-ui/react/alert-dialog'
import type { ReactNode } from 'react'

import { cn } from '#/lib/utils'

import { ActionButton } from './action'

interface ConfirmDialogProps {
  trigger: ReactNode
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  tone?: 'sun' | 'danger'
  pending?: boolean
  onConfirm: () => void
}

/** Designed replacement for `window.confirm` for destructive actions. */
export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'sun',
  pending = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger render={trigger as React.ReactElement} />
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] transition-opacity data-[ending-style]:opacity-0" />
        <AlertDialog.Popup
          className={cn(
            'fixed top-1/2 left-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 -translate-y-1/2',
            'rounded-card border-2 border-ink bg-cream p-6 pop-lg',
          )}
        >
          <AlertDialog.Title className="m-0 font-display text-[28px] leading-tight font-black tracking-[-0.02em]">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="m-0 mt-2 text-[15px] text-ink-soft">
            {description}
          </AlertDialog.Description>
          <div className="mt-6 flex flex-wrap gap-3">
            <AlertDialog.Close
              render={<ActionButton variant="cream">{cancelLabel}</ActionButton>}
            />
            <ActionButton
              variant={tone === 'danger' ? 'pink' : 'sun'}
              disabled={pending}
              onClick={onConfirm}
            >
              {pending ? 'Working…' : confirmLabel}
            </ActionButton>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
