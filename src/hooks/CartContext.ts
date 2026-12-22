import { createContext } from 'react'
import type { Cart, PrasadamItem, Temple } from '../types'

export type CartContextValue = {
  cart: Cart | null
  addToCart: (temple: Temple, item: PrasadamItem) => void
  changeQuantity: (itemId: string, quantity: number) => void
  removeFromCart: (itemId: string) => void
  clearCart: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)
