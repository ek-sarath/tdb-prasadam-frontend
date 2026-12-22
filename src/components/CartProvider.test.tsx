import { act, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderApp } from '../test/renderApp'
import type { Cart } from '../types'
import { CART_STORAGE_KEY, readCart, saveCart } from '../utils/cartStorage'

const aravana = { itemId: 'sab-aravana', name: 'Aravana', price: 100, quantity: 1 }
const appam = { itemId: 'sab-appam', name: 'Appam', price: 50, quantity: 1 }
const cart: Cart = { templeId: 'sabarimala', templeName: 'Sabarimala', lines: [aravana] }

function saveInAnotherTab(changedCart: Cart | null) {
  act(() => {
    saveCart(changedCart)
    window.dispatchEvent(new StorageEvent('storage', { key: CART_STORAGE_KEY }))
  })
}

test('keeps an item added in another tab when this tab changes the cart', async () => {
  saveCart(cart)
  const user = renderApp('/cart')

  saveInAnotherTab({ ...cart, lines: [aravana, appam] })
  await user.click(screen.getByRole('button', { name: 'One more Aravana' }))

  expect(readCart()?.lines).toEqual([{ ...aravana, quantity: 2 }, appam])
})

test('shows an empty cart when another tab empties it', () => {
  saveCart(cart)
  renderApp('/cart')

  saveInAnotherTab(null)

  expect(screen.getByText('Your cart is empty.')).toBeInTheDocument()
  expect(readCart()).toBeNull()
})
