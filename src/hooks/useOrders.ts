import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getOrders } from '../api/prasadamApi'
import type { OrderQuery } from '../types'

export function useOrders(query: OrderQuery) {
  return useQuery({
    queryKey: ['orders', query],
    queryFn: () => getOrders(query),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}
