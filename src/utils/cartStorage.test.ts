import { expect, test } from 'vitest'
import { CART_STORAGE_KEY, readCart, saveCart } from './cartStorage'

const cart = {
  templeId: 'sabarimala',
  templeName: 'Sree Dharma Sastha Temple, Sabarimala',
  lines: [{ itemId: 'sab-aravana', name: 'Aravana', price: 100, quantity: 2 }],
}

test('reads back the saved cart', () => {
  saveCart(cart)
  expect(readCart()).toEqual(cart)

  saveCart(null)
  expect(readCart()).toBeNull()
})

test.each([
  ['text that is not JSON', '{oops'],
  ['another shape', JSON.stringify({ lines: 'none' })],
  ['an impossible quantity', JSON.stringify({ ...cart, lines: [{ ...cart.lines[0], quantity: -3 }] })],
])('ignores %s', (_, savedText) => {
  localStorage.setItem(CART_STORAGE_KEY, savedText)
  expect(readCart()).toBeNull()
})
