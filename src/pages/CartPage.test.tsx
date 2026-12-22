import { cleanup, screen, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../test/renderApp'

async function fillCart(user: UserEvent) {
  await user.click(await screen.findByRole('button', { name: 'Add Aravana' }))
  await user.click(screen.getByRole('button', { name: 'One more Aravana' }))
  await user.click(screen.getByRole('button', { name: 'Add Appam' }))
}

async function openFilledCart() {
  const user = renderApp()
  await fillCart(user)
  await user.click(screen.getByRole('link', { name: 'View cart' }))
  return user
}

const cartItems = () => within(screen.getByRole('region', { name: 'Cart items' }))

test('2 Aravana at ₹100 and 1 Appam at ₹50 shows a total of ₹250', async () => {
  await openFilledCart()

  expect(cartItems().getByText('₹200')).toBeInTheDocument()
  expect(cartItems().getByText('₹50')).toBeInTheDocument()
  expect(cartItems().getByText('₹250')).toBeInTheDocument()
})

test('changing a quantity updates the total', async () => {
  const user = await openFilledCart()

  await user.click(screen.getByRole('button', { name: 'One less Aravana' }))

  expect(cartItems().getByText('₹150')).toBeInTheDocument()
})

test('removing items moves focus on and ends with an empty cart', async () => {
  const user = await openFilledCart()

  await user.click(screen.getByRole('button', { name: 'Remove Aravana' }))
  expect(cartItems().queryByText('Aravana')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Remove Appam' })).toHaveFocus()

  await user.click(screen.getByRole('button', { name: 'Remove Appam' }))
  expect(screen.getByText('Your cart is empty.')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus()
})

test('the cart is still there after a refresh', async () => {
  await openFilledCart()

  cleanup()
  renderApp('/cart')

  expect(cartItems().getByText('₹250')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Cart (3)' })).toBeInTheDocument()
})

test("Back to temples opens the cart's temple", async () => {
  const user = renderApp('/?temple=ambalapuzha')
  await user.click(await screen.findByRole('button', { name: 'Add Palpayasam' }))
  await user.click(screen.getByRole('link', { name: 'View cart' }))

  await user.click(screen.getByRole('link', { name: 'Back to temples' }))

  expect(await screen.findByRole('radio', { name: /Ambalapuzha/ })).toBeChecked()
})

test('the header links to the temples and marks the current page', async () => {
  const user = renderApp('/cart')
  expect(screen.getByRole('link', { name: 'Cart (0)' })).toHaveAttribute('aria-current', 'page')

  await user.click(screen.getByRole('link', { name: 'Temples & prasadam' }))

  expect(await screen.findByRole('group', { name: 'Choose a temple' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Temples & prasadam' })).toHaveAttribute('aria-current', 'page')
})
