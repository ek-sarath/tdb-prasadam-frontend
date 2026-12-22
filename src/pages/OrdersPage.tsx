import { useRef } from 'react'
import { EmptyState } from '../components/EmptyState'
import { ErrorState } from '../components/ErrorState'
import { LoadingState } from '../components/LoadingState'
import { OrderFilterPanel } from '../components/OrderFilterPanel'
import { OrderRow } from '../components/OrderRow'
import { Pagination } from '../components/Pagination'
import { useOrderFilters } from '../hooks/useOrderFilters'
import { useOrders } from '../hooks/useOrders'

const PAGE_SIZE = 10

function formatOrderCount(count: number): string {
  return count === 1 ? '1 order' : `${count} orders`
}

export function OrdersPage() {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { filters, page, setFilters, setPage } = useOrderFilters()
  const ordersQuery = useOrders({ ...filters, page, pageSize: PAGE_SIZE })
  const { data: orderPage, isFetching, isError } = ordersQuery

  function changePage(nextPage: number) {
    setPage(nextPage)
    headingRef.current?.focus()
  }

  function clearFilters() {
    setFilters({})
    headingRef.current?.focus()
  }

  function retry() {
    headingRef.current?.focus()
    void ordersQuery.refetch()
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
            <OrderRow key={order.id} order={order} />
          ))}
        </ul>
        <Pagination
          page={orderPage.page}
          pageCount={orderPage.pageCount}
          onPageChange={changePage}
        />
      </>
    )
  }

  return (
    <section aria-labelledby="orders-heading">
      <OrderFilterPanel filters={filters} onChange={setFilters} onClear={clearFilters} />
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <h1 ref={headingRef} id="orders-heading" tabIndex={-1} className="text-3xl lg:text-4xl">
          Orders to collect
        </h1>
        <p role="status" className="text-lg font-semibold">
          {orderPage && !isFetching && formatOrderCount(orderPage.totalCount)}
        </p>
      </div>
      {renderOrders()}
    </section>
  )
}
