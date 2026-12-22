import type { OrderStatus } from '../types'

const STATUS_STYLES: Record<OrderStatus, string> = {
  Pending: 'bg-turmeric-tint text-ink',
  Collected: 'bg-success-tint text-success',
  Cancelled: 'bg-danger-tint text-danger',
}

type StatusBadgeProps = {
  status: OrderStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`rounded-control px-3 py-1 font-semibold ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  )
}
