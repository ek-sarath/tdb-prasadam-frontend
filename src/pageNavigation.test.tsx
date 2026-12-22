import { screen, waitFor } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderApp } from './test/renderApp'

test('the skip link is the first stop and moves focus to the main content', async () => {
  const user = renderApp()

  await user.tab()
  expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveFocus()
  await user.keyboard('{Enter}')

  expect(screen.getByRole('main')).toHaveFocus()
})

test('opening another page moves focus to its heading and updates the page title', async () => {
  const user = renderApp()
  await waitFor(() => expect(document.title).toBe('Choose prasadam | Prasadam pre-order'))
  expect(document.body).toHaveFocus()

  await user.click(screen.getByRole('link', { name: 'Cart (0)' }))

  expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus()
  expect(document.title).toBe('Your cart | Prasadam pre-order')

  await user.click(screen.getByRole('link', { name: 'Counter staff: orders' }))

  expect(screen.getByRole('heading', { name: 'Orders' })).toHaveFocus()
  expect(document.title).toBe('Orders | Prasadam pre-order')
})
