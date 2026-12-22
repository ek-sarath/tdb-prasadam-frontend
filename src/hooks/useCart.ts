import { useContext } from 'react'
import { CartContext } from './CartContext'

export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart needs a CartProvider above it')
  return value
}
