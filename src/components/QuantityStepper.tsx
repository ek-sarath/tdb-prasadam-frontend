import { MAX_QUANTITY, MIN_QUANTITY } from '../utils/cart'

type QuantityStepperProps = {
  itemName: string
  quantity: number
  onChange: (quantity: number) => void
}

const buttonStyle =
  'min-h-11 min-w-11 cursor-pointer rounded-control border-2 border-leaf bg-leaf px-3 text-lg leading-none font-semibold text-surface hover:bg-leaf-dark aria-disabled:cursor-not-allowed aria-disabled:bg-leaf-tint aria-disabled:text-ink-soft disabled:cursor-not-allowed disabled:bg-leaf-tint disabled:text-ink-soft'

export function QuantityStepper({ itemName, quantity, onChange }: QuantityStepperProps) {
  const isInCart = quantity > 0
  const isAtMinimum = quantity <= MIN_QUANTITY
  const isAtMaximum = quantity >= MAX_QUANTITY

  return (
    <div role="group" aria-label={`Quantity of ${itemName}`} className="flex items-center gap-1">
      {isInCart && (
        <button
          key="decrease"
          type="button"
          aria-label={`One less ${itemName}`}
          aria-disabled={isAtMinimum}
          onClick={() => !isAtMinimum && onChange(quantity - 1)}
          className={buttonStyle}
        >
          −
        </button>
      )}
      <span aria-live="polite" className="text-center text-xl font-semibold tabular-nums">
        {isInCart && <span className="inline-block min-w-9">{quantity}</span>}
      </span>
      <button
        key="increase"
        type="button"
        aria-label={isInCart ? `One more ${itemName}` : `Add ${itemName}`}
        aria-disabled={isAtMaximum}
        onClick={() => !isAtMaximum && onChange(quantity + 1)}
        className={buttonStyle}
      >
        {isInCart ? '+' : 'Add'}
      </button>
    </div>
  )
}
