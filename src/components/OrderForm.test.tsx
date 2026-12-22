import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { networkConfig } from '../api/network'
import { renderApp } from '../test/renderApp'
import type { Cart } from '../types'
import { saveCart } from '../utils/cartStorage'
import { addDays, toLocalIsoDate } from '../utils/date'

const cart: Cart = {
  templeId: 'sabarimala',
  templeName: 'Sree Dharma Sastha Temple, Sabarimala',
  lines: [{ itemId: 'sab-aravana', name: 'Aravana', price: 100, quantity: 1 }],
}

beforeEach(() => saveCart(cart))

const nameField = () => screen.getByLabelText("Devotee's name")
const phoneField = () => screen.getByLabelText('Phone number')
const counterField = () => screen.getByLabelText('Collection counter')
const dateField = () => screen.getByLabelText('Collection date')
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Place order' }))

test('shows a message next to each invalid field and moves to the first', async () => {
  renderApp('/cart')

  await submit()

  await waitFor(() => expect(nameField()).toHaveAccessibleDescription("Enter the devotee's name"))
  expect(phoneField()).toHaveAccessibleDescription(/Enter a 10-digit mobile number/)
  expect(counterField()).toHaveAccessibleDescription('Choose a collection counter')
  expect(dateField()).toHaveAccessibleDescription('Choose a collection date')
  expect(nameField()).toHaveFocus()
  expect(screen.queryByText('Your details are complete.')).not.toBeInTheDocument()
})

test('rejects a past collection date and accepts today', async () => {
  const user = renderApp('/cart')
  await screen.findByRole('option', { name: 'Pampa Counter' })
  await user.type(nameField(), 'Lakshmi Nair')
  await user.type(phoneField(), '+91 98765 43210')
  await user.selectOptions(counterField(), 'Pampa Counter')

  await user.type(dateField(), toLocalIsoDate(addDays(new Date(), -1)))
  await submit()
  await waitFor(() => expect(dateField()).toHaveAccessibleDescription('Choose today or a later date'))

  await user.clear(dateField())
  await user.type(dateField(), toLocalIsoDate(new Date()))
  await submit()
  expect(await screen.findByText('Your details are complete.')).toBeInTheDocument()
})

test('keeps typed values when the counters fail to load and are tried again', async () => {
  networkConfig.failureRate = 1
  const user = renderApp('/cart')
  await user.type(nameField(), 'Lakshmi Nair')
  expect(await screen.findByText('We could not load the counters.')).toBeInTheDocument()

  networkConfig.failureRate = 0
  await user.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await screen.findByRole('option', { name: 'Main Counter' })).toBeInTheDocument()
  expect(counterField()).toHaveFocus()
  expect(nameField()).toHaveValue('Lakshmi Nair')
})
