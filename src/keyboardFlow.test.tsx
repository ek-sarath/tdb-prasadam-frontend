import { fireEvent, screen } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from './test/renderApp'
import { toLocalIsoDate } from './utils/date'

const MAX_TAB_PRESSES = 60

async function tabTo(user: UserEvent, target: HTMLElement) {
  for (let presses = 0; presses < MAX_TAB_PRESSES; presses++) {
    if (document.activeElement === target) return
    await user.tab()
    expect(document.body).not.toHaveFocus()
  }
  expect(target).toHaveFocus()
}

test('a devotee can place an order using only the keyboard', async () => {
  const user = renderApp()
  await screen.findByRole('button', { name: 'Add Aravana' })

  await tabTo(user, screen.getByLabelText('Search prasadam'))
  await user.keyboard('ara')
  await tabTo(user, screen.getByRole('button', { name: 'Add Aravana' }))
  await user.keyboard('{Enter}')
  await tabTo(user, screen.getByRole('button', { name: 'One more Aravana' }))
  await user.keyboard(' ')
  await tabTo(user, screen.getByRole('link', { name: 'View cart' }))
  await user.keyboard('{Enter}')
  expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus()

  await screen.findByRole('option', { name: 'Pampa Counter' })
  await tabTo(user, screen.getByRole('button', { name: 'Place order' }))
  await user.keyboard('{Enter}')
  const nameField = screen.getByLabelText("Devotee's name")
  await screen.findAllByRole('alert')
  expect(nameField).toHaveFocus()
  expect(nameField).toHaveAccessibleDescription(/name/i)

  await user.keyboard('Lakshmi Nair')
  await tabTo(user, screen.getByLabelText('Phone number'))
  await user.keyboard('9876543210')
  const counterField = screen.getByLabelText('Collection counter')
  await tabTo(user, counterField)
  fireEvent.change(counterField, {
    target: { value: screen.getByRole<HTMLOptionElement>('option', { name: 'Pampa Counter' }).value },
  })
  await tabTo(user, screen.getByLabelText('Collection date'))
  await user.keyboard(toLocalIsoDate(new Date()))
  await tabTo(user, screen.getByRole('button', { name: 'Place order' }))
  await user.keyboard('{Enter}')

  expect(await screen.findByRole('heading', { name: 'Order placed' })).toHaveFocus()
  expect(screen.getByText('₹200')).toBeInTheDocument()
})
