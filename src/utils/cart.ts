import type { Cart, PrasadamItem, Temple } from '../types'

export const MIN_QUANTITY = 1
export const MAX_QUANTITY = 20

function clampQuantity(quantity: number): number {
  return Math.min(Math.max(quantity, MIN_QUANTITY), MAX_QUANTITY)
}

export function getQuantity(cart: Cart | null, itemId: string): number {
  return cart?.lines.find((line) => line.itemId === itemId)?.quantity ?? 0
}

export function countItems(cart: Cart | null): number {
  return cart?.lines.reduce((count, line) => count + line.quantity, 0) ?? 0
}

export function belongsToAnotherTemple(cart: Cart | null, templeId: string): boolean {
  return cart !== null && cart.templeId !== templeId
}

export function setQuantity(cart: Cart, itemId: string, quantity: number): Cart {
  return {
    ...cart,
    lines: cart.lines.map((line) =>
      line.itemId === itemId ? { ...line, quantity: clampQuantity(quantity) } : line,
    ),
  }
}

export function addItem(cart: Cart | null, temple: Temple, item: PrasadamItem): Cart {
  const newLine = { itemId: item.id, name: item.name, price: item.price, quantity: MIN_QUANTITY }

  if (!cart || belongsToAnotherTemple(cart, temple.id)) {
    return { templeId: temple.id, templeName: `${temple.name}, ${temple.place}`, lines: [newLine] }
  }

  const quantity = getQuantity(cart, item.id)
  if (quantity > 0) return setQuantity(cart, item.id, quantity + 1)
  return { ...cart, lines: [...cart.lines, newLine] }
}

export function removeItem(cart: Cart, itemId: string): Cart | null {
  const lines = cart.lines.filter((line) => line.itemId !== itemId)
  return lines.length > 0 ? { ...cart, lines } : null
}
