import { useEffect, useRef } from 'react'
import type { Order } from '../types'
import { formatRupees } from '../utils/money'
import { DateStub } from './DateStub'
import { StatusBadge } from './StatusBadge'

type OrderRowProps = {
  order: Order
  shouldFocus: boolean
  onCancel: (order: Order) => void
}

export function OrderRow({ order, shouldFocus, onCancel }: OrderRowProps) {
  const rowRef = useRef<HTMLLIElement>(null)

  useEffect(() => {
    if (shouldFocus) rowRef.current?.focus()
  }, [shouldFocus])

  return (
    <li
      ref={rowRef}
      tabIndex={-1}
      aria-label={`Order ${order.id}`}
      className="grid overflow-hidden rounded-control bg-surface md:grid-cols-[7rem_1fr]"
    >
      <DateStub isoDate={order.collectionDate} />
      <div className="grid gap-x-6 gap-y-3 p-4 md:grid-cols-2 lg:grid-cols-[1.2fr_1.3fr_6rem_11rem] lg:items-center">
        <div>
          <h2 className="text-xl wrap-anywhere">{order.devoteeName}</h2>
          <p className="tabular-nums">{order.phone}</p>
          <p className="text-ink-soft">
            {order.id}, {order.counterName}
          </p>
        </div>
        <ul aria-label="Items">
          {order.lines.map((line) => (
            <li key={line.itemId}>
              <span className="font-semibold tabular-nums">{line.quantity} ×</span> {line.name}
            </li>
          ))}
        </ul>
        <p className="font-display text-2xl font-bold text-leaf tabular-nums lg:text-right">
          <span className="sr-only">Total </span>
          {formatRupees(order.total)}
        </p>
        <div className="flex flex-wrap items-center gap-3 lg:flex-col lg:items-end">
          <StatusBadge status={order.status} />
          {order.status === 'Pending' && (
            <button
              type="button"
              onClick={() => onCancel(order)}
              className="min-h-11 cursor-pointer rounded-control border-2 border-danger px-4 font-semibold text-danger hover:bg-danger hover:text-surface"
            >
              Cancel order<span className="sr-only"> {order.id}</span>
            </button>
          )}
        </div>
      </div>
    </li>
  )
}
