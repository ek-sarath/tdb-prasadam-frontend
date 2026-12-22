import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router'
import { expect, test } from 'vitest'
import { networkConfig } from '../api/network'
import { App } from '../App'
import { AppProviders } from '../AppProviders'

function loadApp() {
  return render(
    <AppProviders>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AppProviders>,
  )
}

function openOrders(search = '') {
  window.history.replaceState(null, '', `/orders${search}`)
  return { user: userEvent.setup(), ...loadApp() }
}

const findOrderRows = () => screen.findAllByRole('listitem', { name: /^Order TDB-/ })
const orderNames = () =>
  screen
    .getAllByRole('listitem', { name: /^Order TDB-/ })
    .map((row) => row.getAttribute('aria-label'))

test('lists orders with date, devotee, items, total and status', async () => {
  openOrders()

  const [firstRow, ...otherRows] = await findOrderRows()
  expect(otherRows).toHaveLength(9)
  expect(within(firstRow).getByRole('time')).toHaveAttribute('datetime')
  expect(within(firstRow).getByRole('heading')).toHaveTextContent(/\w/)
  expect(within(firstRow).getByRole('list', { name: 'Items' })).toHaveTextContent(/\d × \w+/)
  expect(firstRow).toHaveTextContent(/Total ₹\d+/)
  expect(within(firstRow).getByText(/^(Pending|Collected|Cancelled)$/)).toBeInTheDocument()
})

test('moves between pages and moves focus to the heading', async () => {
  const { user } = openOrders()
  await findOrderRows()
  const firstPage = orderNames()
  expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()

  await user.click(screen.getByRole('button', { name: 'Next' }))

  expect(await screen.findByText('Page 2 of 5')).toBeInTheDocument()
  expect(orderNames()).not.toEqual(firstPage)
  expect(window.location.search).toBe('?page=2')
  expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
})

test('shows the last page when the address asks for a page past the end', async () => {
  openOrders('?page=99')

  expect(await screen.findByText('Page 5 of 5')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
})

test('shows an error when orders fail to load, and trying again works', async () => {
  networkConfig.failureRate = 1
  const { user } = openOrders()
  expect(await screen.findByRole('alert')).toHaveTextContent('We could not load the orders.')

  networkConfig.failureRate = 0
  await user.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await findOrderRows()).toHaveLength(10)
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})
