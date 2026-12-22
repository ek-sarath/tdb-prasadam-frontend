import { createContext } from 'react'
import type { Order, OrderRequest } from '../types'

export type OrderDetails = Omit<OrderRequest, 'requestId'>

export type PlaceOrderContextValue = {
  placeOrder: (details: OrderDetails, onPlaced: (order: Order) => void) => void
  isPlacing: boolean
  hasFailed: boolean
  dismissFailure: () => void
}

export const PlaceOrderContext = createContext<PlaceOrderContextValue | null>(null)
