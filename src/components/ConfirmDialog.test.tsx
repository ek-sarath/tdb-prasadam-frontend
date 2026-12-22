import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import '../test/dialogSupport'
import { ConfirmDialog } from './ConfirmDialog'

function renderDialog(isBusy = false) {
  const onConfirm = vi.fn()
  const onCancel = vi.fn()
  render(
    <ConfirmDialog
      title="Replace your cart?"
      confirmLabel="Replace cart"
      cancelLabel="Keep my cart"
      isBusy={isBusy}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      Your cart will be emptied.
    </ConfirmDialog>,
  )
  return { onConfirm, onCancel, user: userEvent.setup() }
}

test('opens as a named dialog with its message', () => {
  renderDialog()

  const dialog = screen.getByRole('dialog', { name: 'Replace your cart?' })
  expect(dialog).toHaveAccessibleDescription('Your cart will be emptied.')
})

test('reports the choice that was made', async () => {
  const { onConfirm, onCancel, user } = renderDialog()

  await user.click(screen.getByRole('button', { name: 'Replace cart' }))
  expect(onConfirm).toHaveBeenCalledOnce()
  expect(onCancel).not.toHaveBeenCalled()

  await user.click(screen.getByRole('button', { name: 'Keep my cart' }))
  expect(onCancel).toHaveBeenCalledOnce()
})

test('disables both buttons while busy', () => {
  renderDialog(true)

  expect(screen.getByRole('button', { name: 'Replace cart' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Keep my cart' })).toBeDisabled()
})
