import { Link } from 'react-router'
import type { Cart } from '../types'
import { countItems } from '../utils/cart'
import { calculateTotal, formatRupees } from '../utils/money'

type CartSummaryProps = {
  cart: Cart | null
}

export function CartSummary({ cart }: CartSummaryProps) {
  if (!cart) {
    return (
      <aside aria-label="Cart summary" className="token-edge hidden bg-turmeric-tint px-5 pt-8 pb-5 lg:block">
        <h2 className="text-2xl">Your cart</h2>
        <p className="text-lg">Nothing added yet.</p>
      </aside>
    )
  }

  const itemCount = countItems(cart)

  return (
    <aside
      aria-label="Cart summary"
      className="token-edge sticky bottom-0 flex items-center justify-between gap-4 bg-turmeric px-5 pt-5 pb-3 lg:top-6 lg:bottom-auto lg:block lg:pt-8 lg:pb-5"
    >
      <h2 className="hidden text-2xl lg:block">Your cart</h2>
      <p className="hidden lg:block">{cart.templeName}</p>
      <p className="leading-tight font-semibold lg:mt-4">
        {itemCount} {itemCount === 1 ? 'item' : 'items'}
        <span className="block font-display text-3xl leading-none font-bold tabular-nums lg:text-5xl">
          {formatRupees(calculateTotal(cart.lines))}
        </span>
      </p>
      <Link
        to="/cart"
        className="inline-flex min-h-12 items-center justify-center rounded-control bg-leaf px-6 text-lg font-semibold text-surface hover:bg-leaf-dark hover:underline lg:mt-4 lg:w-full"
      >
        View cart
      </Link>
    </aside>
  )
}
