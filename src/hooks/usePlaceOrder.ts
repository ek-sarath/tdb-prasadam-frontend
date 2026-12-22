import { useContext } from 'react'
import { PlaceOrderContext } from './PlaceOrderContext'

export function usePlaceOrder() {
  const value = useContext(PlaceOrderContext)
  if (!value) throw new Error('usePlaceOrder needs a PlaceOrderProvider above it')
  return value
}
