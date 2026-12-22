import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cancelOrder } from '../api/prasadamApi'
import type { Order, OrderPage } from '../types'

function replaceOrder(orderPage: OrderPage | undefined, updated: Order): OrderPage | undefined {
  if (!orderPage) return undefined
  return {
    ...orderPage,
    orders: orderPage.orders.map((order) => (order.id === updated.id ? updated : order)),
  }
}

export function useCancelOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: (cancelledOrder) => {
      queryClient.setQueriesData<OrderPage>({ queryKey: ['orders'] }, (orderPage) =>
        replaceOrder(orderPage, cancelledOrder),
      )
    },
  })
}
