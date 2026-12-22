import type { MouseEvent } from 'react'

type SkipLinkProps = {
  targetId: string
}

export function SkipLink({ targetId }: SkipLinkProps) {
  function focusTarget(event: MouseEvent) {
    event.preventDefault()
    document.getElementById(targetId)?.focus()
  }

  return (
    <a
      href={`#${targetId}`}
      onClick={focusTarget}
      className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-control focus:bg-turmeric focus:px-4 focus:text-lg focus:font-semibold focus:text-ink"
    >
      Skip to main content
    </a>
  )
}
