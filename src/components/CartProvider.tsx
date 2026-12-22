import { useEffect, useState, type ReactNode } from 'react'
import { CartContext, type CartContextValue } from '../hooks/CartContext'
import { addItem, removeItem, setQuantity } from '../utils/cart'
import { readCart, saveCart } from '../utils/cartStorage'

type CartProviderProps = {
  children: ReactNode
}

export function CartProvider({ children }: CartProviderProps) {
  const [cart, setCart] = useState(readCart)

  useEffect(() => saveCart(cart), [cart])

  const value: CartContextValue = {
    cart,
    addToCart: (temple, item) => setCart((current) => addItem(current, temple, item)),
    changeQuantity: (itemId, quantity) =>
      setCart((current) => current && setQuantity(current, itemId, quantity)),
    removeFromCart: (itemId) => setCart((current) => current && removeItem(current, itemId)),
    clearCart: () => setCart(null),
  }

  return <CartContext value={value}>{children}</CartContext>
}
