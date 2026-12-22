import { Button } from './Button'

type PaginationProps = {
  page: number
  pageCount: number
  isLoading: boolean
  onPageChange: (page: number) => void
}

const DISABLED_STYLE =
  'disabled:cursor-not-allowed disabled:bg-leaf-tint disabled:text-ink-soft disabled:hover:bg-leaf-tint disabled:hover:text-ink-soft'

export function Pagination({ page, pageCount, isLoading, onPageChange }: PaginationProps) {
  return (
    <nav aria-label="Order pages" className="mt-6 flex items-center justify-between gap-3">
      <Button
        className={DISABLED_STYLE}
        disabled={isLoading || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>
      <p className="text-center font-display text-xl font-bold tabular-nums">
        Page {page} of {pageCount}
      </p>
      <Button
        className={DISABLED_STYLE}
        disabled={isLoading || page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  )
}
