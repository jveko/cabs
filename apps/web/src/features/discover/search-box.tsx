import { useNavigate } from '@tanstack/react-router'
import { useEffect, useId, useRef, useState } from 'react'

import { TextInput } from '#/components/field'

/** Debounced search box writing `q` into the URL. */
export function SearchBox({ value }: { value: string }) {
  const navigate = useNavigate({ from: '/explore' })
  const id = useId()
  const [draft, setDraft] = useState(value)
  const mounted = useRef(false)

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }

    const timer = setTimeout(() => {
      void navigate({
        to: '/explore',
        replace: true,
        search: (previous) => ({ ...previous, q: draft.trim() || undefined }),
      })
    }, 300)

    return () => clearTimeout(timer)
  }, [draft, navigate])

  return (
    <label className="flex flex-col gap-2" htmlFor={id}>
      <span className="text-[14px] font-bold text-text">Search by name or location</span>
      <TextInput
        id={id}
        type="search"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="Sunday run, GBK, indie night…"
        data-testid="search-input"
        className="sm:min-w-[280px]"
      />
    </label>
  )
}
