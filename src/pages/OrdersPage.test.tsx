import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { BrowserRouter } from 'react-router'
import { expect, test } from 'vitest'
import { networkConfig } from '../api/network'
import { App } from '../App'
import { AppProviders } from '../AppProviders'
import '../test/dialogSupport'
import { toLocalIsoDate } from '../utils/date'

function loadApp() {
  return render(
    <AppProviders>
      <BrowserRouter useTransitions={false}>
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

test('paging waits for the new list after a filter changes', async () => {
  const { user } = openOrders('?page=3')
  await screen.findByText('Page 3 of 5')

  Object.assign(networkConfig, { minDelayMs: 300, maxDelayMs: 300 })
  await user.selectOptions(statusField(), 'Pending')
  expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Next' }))

  expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument()
  expect(window.location.search).toBe('?status=Pending')
  expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled()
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

const statusField = () => screen.getByRole('combobox', { name: 'Status' })
const dateField = () => screen.getByLabelText('Collection date')
const today = toLocalIsoDate(new Date())

test('filtering by status shows only matching orders and goes back to page 1', async () => {
  const { user } = openOrders('?page=3')
  await screen.findByText('Page 3 of 5')

  await user.selectOptions(statusField(), 'Cancelled')

  expect(await screen.findByText('Page 1 of 1')).toBeInTheDocument()
  const rows = await findOrderRows()
  expect(rows).toHaveLength(7)
  for (const row of rows) {
    expect(within(row).getByText('Cancelled')).toBeInTheDocument()
  }
  expect(window.location.search).toBe('?status=Cancelled')
})

test('refreshing keeps the filters and the current page', async () => {
  const { user, unmount } = openOrders()
  await findOrderRows()
  await user.selectOptions(statusField(), 'Pending')
  await screen.findByText('Page 1 of 3')
  await user.click(screen.getByRole('button', { name: 'Next' }))
  await screen.findByText('Page 2 of 3')
  const namesBeforeRefresh = orderNames()

  unmount()
  loadApp()

  expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument()
  expect(statusField()).toHaveValue('Pending')
  expect(orderNames()).toEqual(namesBeforeRefresh)
})

test('filters by collection date', async () => {
  openOrders()
  await findOrderRows()

  fireEvent.change(dateField(), { target: { value: today } })

  expect(await screen.findByText('Page 1 of 1')).toBeInTheDocument()
  for (const row of await findOrderRows()) {
    expect(within(row).getByRole('time')).toHaveAttribute('datetime', today)
  }
})

test('says when nothing matches and can show all orders again', async () => {
  const { user } = openOrders('?date=2020-01-01')
  expect(await screen.findByText('No orders match these filters.')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Show all orders' }))

  expect(await findOrderRows()).toHaveLength(10)
  expect(dateField()).toHaveValue('')
  expect(window.location.search).toBe('')
})

const phoneField = () => screen.getByRole('searchbox', { name: 'Phone number' })

test('searches by phone number, however it is typed', async () => {
  const { user } = openOrders('?page=2')
  await findOrderRows()

  await user.type(phoneField(), '+91 90076 54321')

  expect(await screen.findByText('1 order')).toBeInTheDocument()
  expect(orderNames()).toEqual(['Order TDB-1002'])
  expect(window.location.search).toBe('?phone=9007654321')
})

test('keeps a status chosen while a phone search is still being typed', async () => {
  const { user } = openOrders()
  await findOrderRows()

  await user.type(phoneField(), '9007')
  await user.selectOptions(statusField(), 'Collected')

  await waitFor(() => expect(window.location.search).toBe('?status=Collected&phone=9007'))
})

test('clears every filter at once', async () => {
  const { user } = openOrders('?status=Pending&phone=90')
  await findOrderRows()

  await user.click(screen.getByRole('button', { name: 'Clear filters' }))

  expect(await screen.findByText('50 orders')).toBeInTheDocument()
  expect(phoneField()).toHaveValue('')
  expect(statusField()).toHaveValue('')
  expect(window.location.search).toBe('')
})

async function openCancelDialog(user: UserEvent) {
  const [firstRow] = await findOrderRows()
  const orderName = firstRow.getAttribute('aria-label') ?? ''
  await user.click(within(firstRow).getByRole('button', { name: /^Cancel order/ }))
  const dialog = screen.getByRole('dialog')
  return { orderName, dialog }
}

const rowNamed = (name: string) => screen.getByRole('listitem', { name })

test('keeping the order changes nothing', async () => {
  const { user } = openOrders('?status=Pending')
  const { orderName, dialog } = await openCancelDialog(user)

  await user.click(within(dialog).getByRole('button', { name: 'Keep order' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(within(rowNamed(orderName)).getByText('Pending')).toBeInTheDocument()
})

test('a failed cancel keeps the dialog open and can be tried again', async () => {
  const { user } = openOrders('?status=Pending')
  const { orderName, dialog } = await openCancelDialog(user)

  networkConfig.failureRate = 1
  await user.click(within(dialog).getByRole('button', { name: 'Cancel order' }))
  expect(await within(dialog).findByRole('alert')).toHaveTextContent('Please try again')
  expect(within(rowNamed(orderName)).getByText('Pending')).toBeInTheDocument()

  networkConfig.failureRate = 0
  await user.click(within(dialog).getByRole('button', { name: 'Cancel order' }))
  expect(await within(rowNamed(orderName)).findByText('Cancelled')).toBeInTheDocument()
})

test('a failed cancel is still reported after the browser closes the dialog', async () => {
  const { user } = openOrders('?status=Pending')
  const { orderName, dialog } = await openCancelDialog(user)

  Object.assign(networkConfig, { failureRate: 1, minDelayMs: 300, maxDelayMs: 300 })
  await user.click(within(dialog).getByRole('button', { name: 'Cancel order' }))
  dialog.removeAttribute('open')
  fireEvent(dialog, new Event('close'))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

  const failure = `We could not cancel ${orderName.replace('Order', 'order')}. Please try again.`
  expect(await screen.findByRole('alert')).toHaveTextContent(failure)
  expect(within(rowNamed(orderName)).getByText('Pending')).toBeInTheDocument()
})

test('a cancelled order shows as cancelled in place, even under the Pending filter', async () => {
  const { user } = openOrders('?status=Pending')
  const { orderName, dialog } = await openCancelDialog(user)

  await user.click(within(dialog).getByRole('button', { name: 'Cancel order' }))

  expect(await within(rowNamed(orderName)).findByText('Cancelled')).toBeInTheDocument()
  expect(screen.getByText(`${orderName} is cancelled.`)).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(rowNamed(orderName)).toHaveFocus()
  expect(within(rowNamed(orderName)).queryByRole('button')).not.toBeInTheDocument()
})

test('only pending orders can be cancelled', async () => {
  openOrders('?status=Collected')
  await findOrderRows()

  expect(screen.queryByRole('button', { name: /^Cancel order/ })).not.toBeInTheDocument()
})
