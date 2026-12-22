import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode } from 'react'
import { BrowserRouter } from 'react-router'
import { expect, test } from 'vitest'
import { App } from './App'
import { AppProviders } from './AppProviders'
import { renderApp } from './test/renderApp'

function renderInBrowserHistory() {
  return render(
    <StrictMode>
      <AppProviders>
        <BrowserRouter useTransitions={false}>
          <App />
        </BrowserRouter>
      </AppProviders>
    </StrictMode>,
  )
}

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

test('going back moves focus to the heading of the page shown first', async () => {
  window.history.replaceState(null, '', '/orders')
  const user = userEvent.setup()
  renderInBrowserHistory()
  await user.click(screen.getByRole('link', { name: 'Cart (0)' }))

  window.history.back()

  await waitFor(() => expect(screen.getByRole('heading', { name: 'Orders' })).toHaveFocus())
})

test('refreshing a page reached by a link leaves focus alone', async () => {
  window.history.replaceState(null, '', '/orders')
  const user = userEvent.setup()
  const { unmount } = renderInBrowserHistory()
  await user.click(screen.getByRole('link', { name: 'Cart (0)' }))
  unmount()

  renderInBrowserHistory()

  expect(screen.getByRole('heading', { name: 'Your cart' })).toBeInTheDocument()
  expect(document.body).toHaveFocus()
})
