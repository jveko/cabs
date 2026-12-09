import { initials } from '#/lib/initials'
import { cn } from '#/lib/utils'

const tones = {
  lilac: 'bg-lilac',
  mint: 'bg-mint',
  peach: 'bg-peach',
} as const

export type PersonTone = keyof typeof tones

/** Canvas `Person`: a 44px rounded-square avatar, name and tag stacked. */
export function Person({
  name,
  tag,
  tone = 'lilac',
}: {
  name: string
  tag: string
  tone?: PersonTone
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 text-[14px]">
      <span
        className={cn(
          'grid size-11 shrink-0 place-items-center rounded-[16px] text-[13px] font-[750] text-text',
          tones[tone],
        )}
        aria-hidden="true"
      >
        {initials(name)}
      </span>
      <div className="min-w-0">
        <p className="m-0 truncate text-[14px] font-bold text-text">{name}</p>
        <p className="m-0 mt-[3px] truncate text-[12px] text-body">{tag}</p>
      </div>
    </div>
  )
}
