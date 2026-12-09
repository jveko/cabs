import { AlertDialog } from '@base-ui/react/alert-dialog'
import type { ReactNode } from 'react'

import { ActionButton } from './action'

interface ConfirmDialogProps {
  trigger: ReactNode
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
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
  pending = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger render={trigger as React.ReactElement} />
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-text/35 backdrop-blur-[2px] transition-opacity data-[ending-style]:opacity-0" />
        <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 -translate-y-1/2 rounded-panel border border-line bg-surface p-6 shadow-card">
          <AlertDialog.Title className="m-0 font-display text-[26px] leading-[1.08] font-extrabold tracking-[-0.04em]">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="m-0 mt-2 text-[15px] leading-[1.4] text-body">
            {description}
          </AlertDialog.Description>
          <div className="mt-6 flex flex-wrap gap-3">
            <AlertDialog.Close
              render={<ActionButton variant="outline">{cancelLabel}</ActionButton>}
            />
            <ActionButton variant="primary" disabled={pending} onClick={onConfirm}>
              {pending ? 'Working…' : confirmLabel}
            </ActionButton>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
