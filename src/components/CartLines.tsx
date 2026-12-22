import type { OrderLine } from '../types'
import { calculateTotal, formatRupees } from '../utils/money'
import { QuantityStepper } from './QuantityStepper'

type CartLinesProps = {
  lines: OrderLine[]
  removeButtonId: (itemId: string) => string
  onQuantityChange: (itemId: string, quantity: number) => void
  onRemove: (itemId: string) => void
}

export function CartLines({ lines, removeButtonId, onQuantityChange, onRemove }: CartLinesProps) {
  return (
    <ul className="divide-y-2 divide-dashed divide-edge">
      {lines.map((line) => (
        <li key={line.itemId} className="py-4">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-xl font-semibold wrap-anywhere">{line.name}</span>
            <span className="font-display text-2xl font-bold tabular-nums">
              {formatRupees(calculateTotal([line]))}
            </span>
          </div>
          <p>{formatRupees(line.price)} each</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <QuantityStepper
              itemName={line.name}
              quantity={line.quantity}
              onChange={(quantity) => onQuantityChange(line.itemId, quantity)}
            />
            <button
              id={removeButtonId(line.itemId)}
              type="button"
              aria-label={`Remove ${line.name}`}
              onClick={() => onRemove(line.itemId)}
              className="min-h-11 -mr-3 cursor-pointer rounded-control px-3 font-semibold text-danger underline underline-offset-4 hover:bg-danger-tint disabled:cursor-not-allowed disabled:text-ink-soft"
            >
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}
