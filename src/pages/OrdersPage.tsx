import { useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { ErrorState } from '../components/ErrorState'
import { LoadingState } from '../components/LoadingState'
import { OrderFilterPanel } from '../components/OrderFilterPanel'
import { OrderRow } from '../components/OrderRow'
import { Pagination } from '../components/Pagination'
import { useCancelOrder } from '../hooks/useCancelOrder'
import { useOrderFilters } from '../hooks/useOrderFilters'
import { useOrders } from '../hooks/useOrders'
import { usePageHeading } from '../hooks/usePageHeading'
import type { Order } from '../types'
import type { OrderFilters } from '../utils/orderFilters'
import { formatRupees } from '../utils/money'

const PAGE_SIZE = 10

function formatOrderCount(count: number): string {
  return count === 1 ? '1 order' : `${count} orders`
}

export function OrdersPage() {
  const headingRef = usePageHeading('Orders')
  const { filters, page, setFilters, setPage } = useOrderFilters()
  const ordersQuery = useOrders({ ...filters, page, pageSize: PAGE_SIZE })
  const cancellation = useCancelOrder()
  const [orderToCancel, setOrderToCancel] = useState<Order>()
  const { data: orderPage, isFetching, isError } = ordersQuery

  function changeFilters(nextFilters: OrderFilters) {
    cancellation.reset()
    setFilters(nextFilters)
  }

  function changePage(nextPage: number) {
    cancellation.reset()
    setPage(nextPage)
    headingRef.current?.focus()
  }

  function clearFilters() {
    changeFilters({})
    headingRef.current?.focus()
  }

  function retry() {
    headingRef.current?.focus()
    void ordersQuery.refetch()
  }

  function askToCancel(order: Order) {
    cancellation.reset()
    setOrderToCancel(order)
  }

  function confirmCancel(order: Order) {
    cancellation.mutate(order.id, { onSuccess: () => setOrderToCancel(undefined) })
  }

  function renderOrders() {
    if (isError && !isFetching) {
      return <ErrorState message="We could not load the orders." onRetry={retry} />
    }
    if (!orderPage) return <LoadingState message="Loading orders…" />
    if (orderPage.totalCount === 0) {
      return (
        <EmptyState
          message="No orders match these filters."
          action={{ label: 'Show all orders', onClick: clearFilters }}
        />
      )
    }
    return (
      <>
        <ul
          aria-label="Orders"
          aria-busy={isFetching}
          className="space-y-3 aria-busy:opacity-60"
        >
          {orderPage.orders.map((order) => (
            <OrderRow
              key={order.id}
              order={order}
              shouldFocus={order.id === cancellation.data?.id}
              onCancel={askToCancel}
            />
          ))}
        </ul>
        <Pagination
          page={orderPage.page}
          pageCount={orderPage.pageCount}
          isLoading={ordersQuery.isPlaceholderData}
          onPageChange={changePage}
        />
      </>
    )
  }

  return (
    <section aria-labelledby="orders-heading">
      <OrderFilterPanel filters={filters} onChange={changeFilters} onClear={clearFilters} />
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <h1 ref={headingRef} id="orders-heading" tabIndex={-1} className="text-3xl lg:text-4xl">
          Orders
        </h1>
        <p role="status" className="text-lg font-semibold">
          {orderPage && !isFetching && formatOrderCount(orderPage.totalCount)}
        </p>
      </div>
      <p role="status" className="font-semibold text-success">
        {cancellation.data && `Order ${cancellation.data.id} is cancelled.`}
      </p>
      {cancellation.isError && !orderToCancel && (
        <p role="alert" className="mb-4 rounded-control bg-danger-tint p-3 font-semibold text-danger">
          We could not cancel order {cancellation.variables}. Please try again.
        </p>
      )}
      {renderOrders()}
      {orderToCancel && (
        <ConfirmDialog
          title={`Cancel order ${orderToCancel.id}?`}
          confirmLabel={cancellation.isPending ? 'Cancelling…' : 'Cancel order'}
          cancelLabel="Keep order"
          isBusy={cancellation.isPending}
          onConfirm={() => confirmCancel(orderToCancel)}
          onCancel={() => setOrderToCancel(undefined)}
        >
          <p>
            {orderToCancel.devoteeName}, {formatRupees(orderToCancel.total)}. This cannot be undone.
          </p>
          {cancellation.isError && (
            <p role="alert" className="mt-3 rounded-control bg-danger-tint p-3 font-semibold text-danger">
              We could not cancel this order. Please try again.
            </p>
          )}
        </ConfirmDialog>
      )}
    </section>
  )
}
