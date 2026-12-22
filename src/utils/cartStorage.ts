import { z } from 'zod'
import type { Cart } from '../types'
import { MAX_QUANTITY, MIN_QUANTITY } from './cart'

export const CART_STORAGE_KEY = 'prasadam-cart'

const cartSchema = z.object({
  templeId: z.string().min(1),
  templeName: z.string().min(1),
  lines: z
    .array(
      z.object({
        itemId: z.string().min(1),
        name: z.string().min(1),
        price: z.int().nonnegative(),
        quantity: z.int().min(MIN_QUANTITY).max(MAX_QUANTITY),
      }),
    )
    .min(1),
})

export function readCart(): Cart | null {
  try {
    const savedCart: unknown = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? 'null')
    return cartSchema.safeParse(savedCart).data ?? null
  } catch {
    return null
  }
}

export function saveCart(cart: Cart | null): void {
  try {
    if (cart) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    else localStorage.removeItem(CART_STORAGE_KEY)
  } catch (error) {
    console.warn('The cart could not be saved in this browser', error)
  }
}
