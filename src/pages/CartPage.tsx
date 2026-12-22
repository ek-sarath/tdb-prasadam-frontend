import { Link, useNavigate } from 'react-router'
import { CartLines } from '../components/CartLines'
import { EmptyState } from '../components/EmptyState'
import { OrderForm } from '../components/OrderForm'
import { useCart } from '../hooks/useCart'
import { useCounters } from '../hooks/useCounters'
import { usePageHeading } from '../hooks/usePageHeading'
import { usePlaceOrder } from '../hooks/usePlaceOrder'
import type { Order, OrderFormValues } from '../types'
import type { Confirmation } from '../utils/confirmation'
import { calculateTotal, formatRupees } from '../utils/money'

function removeButtonId(itemId: string): string {
  return `remove-${itemId}`
}

export function CartPage() {
  const { cart, changeQuantity, removeFromCart, clearCart } = useCart()
  const countersQuery = useCounters(cart?.templeId)
  const { placeOrder, isPlacing, hasFailed, dismissFailure } = usePlaceOrder()
  const headingRef = usePageHeading('Your cart')
  const navigate = useNavigate()
  const itemsPage = {
    pathname: '/',
    search: cart ? new URLSearchParams({ temple: cart.templeId }).toString() : '',
  }

  function showConfirmation({ id, counterName, collectionDate, total }: Order, templeName: string) {
    const confirmation: Confirmation = {
      orderId: id,
      templeName,
      counterName,
      collectionDate,
      total,
    }
    clearCart()
    void navigate('/confirmation', { replace: true, state: confirmation })
  }

  function submitOrder(values: OrderFormValues) {
    if (!cart) return
    const lines = cart.lines.map(({ itemId, quantity }) => ({ itemId, quantity }))
    placeOrder({ ...values, templeId: cart.templeId, lines }, (order) =>
      showConfirmation(order, cart.templeName),
    )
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
            <fieldset disabled={isPlacing} className="min-w-0 px-5">
              <CartLines
                lines={cart.lines}
                removeButtonId={removeButtonId}
                onQuantityChange={changeQuantity}
                onRemove={removeLine}
              />
            </fieldset>
            <p className="flex flex-wrap items-baseline justify-between gap-x-4 border-t-4 border-dashed border-turmeric-tint bg-turmeric px-5 py-4 text-xl font-semibold">
              Total
              <strong className="font-display text-5xl leading-none tabular-nums">
                {formatRupees(calculateTotal(cart.lines))}
              </strong>
            </p>
          </section>
          <div
            onChange={dismissFailure}
            className="rounded-control border-2 border-leaf bg-surface p-5 lg:p-8"
          >
            <OrderForm
              counters={countersQuery.data ?? []}
              isLoadingCounters={countersQuery.isFetching}
              hasCounterError={countersQuery.isLoadingError && !countersQuery.isFetching}
              onRetryCounters={() => void countersQuery.refetch()}
              isPlacing={isPlacing}
              hasFailed={hasFailed}
              onSubmit={submitOrder}
            />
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
