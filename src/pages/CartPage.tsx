import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { CartLines } from '../components/CartLines'
import { EmptyState } from '../components/EmptyState'
import { OrderForm } from '../components/OrderForm'
import { useCart } from '../hooks/useCart'
import { useCounters } from '../hooks/useCounters'
import { calculateTotal, formatRupees } from '../utils/money'

function removeButtonId(itemId: string): string {
  return `remove-${itemId}`
}

export function CartPage() {
  const { cart, changeQuantity, removeFromCart } = useCart()
  const countersQuery = useCounters(cart?.templeId)
  const [hasValidDetails, setHasValidDetails] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const navigate = useNavigate()
  const itemsPage = {
    pathname: '/',
    search: cart ? new URLSearchParams({ temple: cart.templeId }).toString() : '',
  }

  function removeLine(itemId: string) {
    const lines = cart?.lines ?? []
    const index = lines.findIndex((line) => line.itemId === itemId)
    const neighbour = lines.at(index + 1) ?? lines.slice(0, index).at(-1)
    const nextFocus = neighbour
      ? document.getElementById(removeButtonId(neighbour.itemId))
      : headingRef.current
    nextFocus?.focus()
    removeFromCart(itemId)
  }

  return (
    <>
      <Link
        to={itemsPage}
        className="inline-flex min-h-11 items-center gap-2 rounded-control text-lg font-semibold text-leaf underline underline-offset-4 hover:decoration-4"
      >
        <span aria-hidden="true">←</span>
        Back to temples
      </Link>
      <h1 ref={headingRef} tabIndex={-1} className="mb-4 text-4xl lg:text-5xl">
        Your cart
      </h1>
      {cart ? (
        <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-10">
          <section aria-label="Cart items" className="token-edge bg-turmeric-tint">
            <div className="flex flex-wrap items-center justify-between gap-x-4 bg-turmeric px-5 pt-5 pb-2">
              <p className="text-lg font-semibold">{cart.templeName}</p>
              <Link
                to={itemsPage}
                className="inline-flex min-h-11 items-center rounded-control font-semibold underline underline-offset-4 hover:decoration-4"
              >
                Add more items
              </Link>
            </div>
            <div className="px-5">
              <CartLines
                lines={cart.lines}
                removeButtonId={removeButtonId}
                onQuantityChange={changeQuantity}
                onRemove={removeLine}
              />
            </div>
            <p className="flex flex-wrap items-baseline justify-between gap-x-4 border-t-4 border-dashed border-turmeric-tint bg-turmeric px-5 py-4 text-xl font-semibold">
              Total
              <strong className="font-display text-5xl leading-none tabular-nums">
                {formatRupees(calculateTotal(cart.lines))}
              </strong>
            </p>
          </section>
          <div
            onChange={() => setHasValidDetails(false)}
            className="rounded-control border-2 border-leaf bg-surface p-5 lg:p-8"
          >
            <OrderForm
              counters={countersQuery.data ?? []}
              isLoadingCounters={countersQuery.isFetching}
              hasCounterError={countersQuery.isLoadingError && !countersQuery.isFetching}
              onRetryCounters={() => void countersQuery.refetch()}
              onSubmit={() => setHasValidDetails(true)}
            />
            <p role="status" className="mt-4 text-lg font-semibold text-success">
              {hasValidDetails && 'Your details are complete.'}
            </p>
          </div>
        </div>
      ) : (
        <EmptyState
          message="Your cart is empty."
          action={{ label: 'Choose prasadam', onClick: () => navigate('/') }}
        />
      )}
    </>
  )
}
