import { act, screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { networkConfig } from '../api/network'
import { createOrder, getOrders } from '../api/prasadamApi'
import { renderApp } from '../test/renderApp'
import type { Cart } from '../types'
import { CART_STORAGE_KEY, saveCart } from '../utils/cartStorage'
import { formatLongDate, toLocalIsoDate } from '../utils/date'

vi.mock('../api/prasadamApi', { spy: true })

const cart: Cart = {
  templeId: 'sabarimala',
  templeName: 'Sree Dharma Sastha Temple, Sabarimala',
  lines: [
    { itemId: 'sab-aravana', name: 'Aravana', price: 100, quantity: 2 },
    { itemId: 'sab-appam', name: 'Appam', price: 50, quantity: 1 },
  ],
}
const today = toLocalIsoDate(new Date())

beforeEach(() => saveCart(cart))
afterEach(() => vi.restoreAllMocks())

const placeButton = () => screen.getByRole('button', { name: 'Place order' })
const countOrders = async () => (await getOrders({ page: 1, pageSize: 1 })).totalCount

function slowDownNetwork() {
  Object.assign(networkConfig, { minDelayMs: 600, maxDelayMs: 600 })
}

const findSlowConfirmation = () =>
  screen.findByRole('heading', { name: 'Order placed' }, { timeout: 3000 })

function loseNextReply() {
  vi.mocked(createOrder).mockImplementationOnce(async (request) => {
    await createOrder(request)
    throw new Error('Reply lost')
  })
}

async function leaveAndReopenCart(user: UserEvent) {
  await user.click(screen.getByRole('link', { name: 'Back to temples' }))
  await user.click(screen.getByRole('link', { name: 'Cart (3)' }))
}

async function fillForm(user: UserEvent) {
  await screen.findByRole('option', { name: 'Pampa Counter' })
  await user.type(screen.getByLabelText("Devotee's name"), 'Lakshmi Nair')
  await user.type(screen.getByLabelText('Phone number'), '98765 43210')
  await user.selectOptions(screen.getByLabelText('Collection counter'), 'Pampa Counter')
  await user.type(screen.getByLabelText('Collection date'), today)
}

test('double-clicking Place order creates one order', async () => {
  const ordersBefore = await countOrders()
  const user = renderApp('/cart')
  await fillForm(user)

  await user.dblClick(placeButton())

  await screen.findByRole('heading', { name: 'Order placed' })
  expect(await countOrders()).toBe(ordersBefore + 1)
})

test('shows the order number, counter, date and total, and empties the cart', async () => {
  const user = renderApp('/cart')
  await fillForm(user)

  await user.click(placeButton())

  const heading = await screen.findByRole('heading', { name: 'Order placed' })
  await waitFor(() => expect(heading).toHaveFocus())
  expect(screen.getByText(/^TDB-\d+$/)).toBeInTheDocument()
  expect(screen.getByText('Pampa Counter')).toBeInTheDocument()
  expect(screen.getByText(formatLongDate(today))).toBeInTheDocument()
  expect(screen.getByText('₹250')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Cart (0)' })).toBeInTheDocument()
})

test('locks the cart and form while the order is being placed', async () => {
  const user = renderApp('/cart')
  await fillForm(user)
  slowDownNetwork()

  await user.click(placeButton())

  expect(await screen.findByRole('button', { name: 'Placing order…' })).toHaveAttribute(
    'aria-disabled',
    'true',
  )
  expect(screen.getByLabelText("Devotee's name")).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Remove Aravana' })).toBeDisabled()
  await findSlowConfirmation()
})

test('keeps the cart and form after a failure, and a retry places one order', async () => {
  const ordersBefore = await countOrders()
  const user = renderApp('/cart')
  await fillForm(user)
  networkConfig.failureRate = 1

  await user.click(placeButton())

  expect(await screen.findByRole('alert')).toHaveTextContent('We couldn’t place your order.')
  expect(placeButton()).toHaveFocus()
  expect(screen.getByLabelText("Devotee's name")).toHaveValue('Lakshmi Nair')
  expect(screen.getByLabelText('Phone number')).toHaveValue('98765 43210')
  expect(screen.getByLabelText('Collection counter')).toHaveDisplayValue('Pampa Counter')
  expect(screen.getByLabelText('Collection date')).toHaveValue(today)
  expect(within(screen.getByRole('region', { name: 'Cart items' })).getByText('₹250')).toBeInTheDocument()

  networkConfig.failureRate = 0
  await user.click(placeButton())

  await screen.findByRole('heading', { name: 'Order placed' })
  expect(await countOrders()).toBe(ordersBefore + 1)
})

test('the failure message goes away when the details are edited', async () => {
  const user = renderApp('/cart')
  await fillForm(user)
  networkConfig.failureRate = 1
  await user.click(placeButton())
  expect(await screen.findByRole('alert')).toHaveTextContent('We couldn’t place your order.')

  await user.clear(screen.getByLabelText('Phone number'))

  expect(screen.queryByText(/We couldn’t place your order/)).not.toBeInTheDocument()
})

test('still confirms the order after leaving the cart while it is being placed', async () => {
  const user = renderApp('/cart')
  await fillForm(user)
  slowDownNetwork()

  await user.click(placeButton())
  await screen.findByRole('button', { name: 'Placing order…' })
  await user.click(screen.getByRole('link', { name: 'Prasadam pre-order' }))

  await findSlowConfirmation()
  await waitFor(() => expect(screen.getByRole('link', { name: 'Cart (0)' })).toBeInTheDocument())
})

test('still confirms the order when another tab empties the cart while it is being placed', async () => {
  const user = renderApp('/cart')
  await fillForm(user)
  slowDownNetwork()
  await user.click(placeButton())
  await screen.findByRole('button', { name: 'Placing order…' })

  act(() => {
    saveCart(null)
    window.dispatchEvent(new StorageEvent('storage', { key: CART_STORAGE_KEY }))
  })

  await findSlowConfirmation()
  expect(screen.getByText(cart.templeName)).toBeInTheDocument()
})

test('opening the confirmation without an order offers the items', async () => {
  const user = renderApp('/confirmation')
  expect(screen.getByRole('heading', { name: 'No order to show' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Choose prasadam' }))

  expect(await screen.findByRole('button', { name: 'One more Aravana' })).toBeInTheDocument()
})

test('places the order where randomUUID is missing, such as on plain HTTP', async () => {
  vi.spyOn(crypto, 'randomUUID').mockImplementation(() => {
    throw new TypeError('crypto.randomUUID is not a function')
  })
  const user = renderApp('/cart')
  await fillForm(user)

  await user.click(placeButton())

  expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
})

test('a retry after a lost reply does not create a second order', async () => {
  const ordersBefore = await countOrders()
  const user = renderApp('/cart')
  await fillForm(user)
  loseNextReply()
  await user.click(placeButton())
  expect(await screen.findByRole('alert')).toHaveTextContent('We couldn’t place your order.')

  await user.click(placeButton())

  await screen.findByRole('heading', { name: 'Order placed' })
  expect(await countOrders()).toBe(ordersBefore + 1)
})

test('leaving the cart after a lost reply and ordering the same again creates one order', async () => {
  const ordersBefore = await countOrders()
  const user = renderApp('/cart')
  await fillForm(user)
  loseNextReply()
  await user.click(placeButton())
  await screen.findByText(/We couldn’t place your order/)

  await leaveAndReopenCart(user)
  await fillForm(user)
  await user.click(placeButton())

  await screen.findByRole('heading', { name: 'Order placed' })
  expect(await countOrders()).toBe(ordersBefore + 1)
})

test('the cart is still locked after leaving and returning while the order is being placed', async () => {
  const user = renderApp('/cart')
  await fillForm(user)
  slowDownNetwork()
  await user.click(placeButton())
  await screen.findByRole('button', { name: 'Placing order…' })

  await leaveAndReopenCart(user)

  expect(screen.getByRole('button', { name: 'Placing order…' })).toHaveAttribute(
    'aria-disabled',
    'true',
  )
  expect(screen.getByRole('button', { name: 'Remove Aravana' })).toBeDisabled()
  await findSlowConfirmation()
})

test('ordering the same items again after a success creates a new order', async () => {
  const ordersBefore = await countOrders()
  const user = renderApp('/cart')
  await fillForm(user)
  await user.click(placeButton())
  await screen.findByRole('heading', { name: 'Order placed' })

  act(() => {
    saveCart(cart)
    window.dispatchEvent(new StorageEvent('storage', { key: CART_STORAGE_KEY }))
  })
  await user.click(screen.getByRole('link', { name: 'Cart (3)' }))
  await fillForm(user)
  await user.click(placeButton())

  await screen.findByRole('heading', { name: 'Order placed' })
  expect(await countOrders()).toBe(ordersBefore + 2)
})
