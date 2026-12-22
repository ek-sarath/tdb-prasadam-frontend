import { useId } from 'react'
import { usePhoneSearch } from '../hooks/usePhoneSearch'
import { ORDER_STATUSES } from '../types'
import type { OrderFilters } from '../utils/orderFilters'
import { Button } from './Button'
import { SearchField } from './SearchField'

type OrderFilterPanelProps = {
  filters: OrderFilters
  onChange: (filters: OrderFilters) => void
  onClear: () => void
}

const LABEL_STYLE = 'mb-2 block font-display text-xl font-bold'
const CONTROL_STYLE =
  'min-h-12 w-full rounded-control border-2 border-edge bg-surface px-4 text-lg text-ink'

export function OrderFilterPanel({ filters, onChange, onClear }: OrderFilterPanelProps) {
  const dateId = useId()
  const statusId = useId()
  const phoneSearch = usePhoneSearch(filters.phone ?? '', (phone) =>
    onChange({ ...filters, phone: phone || undefined }),
  )
  const hasFilters = phoneSearch.text !== '' || Object.values(filters).some(Boolean)

  function clearFilters() {
    phoneSearch.setText('')
    onClear()
  }

  return (
    <div
      role="search"
      aria-label="Orders"
      className="mb-8 grid items-end gap-4 rounded-control border-b-8 border-turmeric bg-leaf p-5 text-surface sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto]"
    >
      <SearchField
        label="Phone number"
        inputMode="tel"
        value={phoneSearch.text}
        onChange={phoneSearch.setText}
      />
      <div>
        <label htmlFor={dateId} className={LABEL_STYLE}>
          Collection date
        </label>
        <input
          id={dateId}
          type="date"
          value={filters.collectionDate ?? ''}
          onChange={(event) =>
            onChange({ ...filters, collectionDate: event.target.value || undefined })
          }
          className={CONTROL_STYLE}
        />
      </div>
      <div>
        <label htmlFor={statusId} className={LABEL_STYLE}>
          Status
        </label>
        <select
          id={statusId}
          value={filters.status ?? ''}
          onChange={(event) =>
            onChange({
              ...filters,
              status: ORDER_STATUSES.find((status) => status === event.target.value),
            })
          }
          className={CONTROL_STYLE}
        >
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>
      <Button
        className="min-h-12 disabled:cursor-not-allowed disabled:bg-leaf-dark disabled:text-leaf-tint enabled:hover:bg-surface enabled:hover:text-ink sm:justify-self-start"
        disabled={!hasFilters}
        onClick={clearFilters}
      >
        Clear filters
      </Button>
    </div>
  )
}
