import { screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderApp } from '../test/renderApp'

async function addFromSecondTemple() {
  const user = renderApp()
  await user.click(await screen.findByRole('button', { name: 'Add Aravana' }))
  await user.click(screen.getByRole('radio', { name: /Ambalapuzha/ }))
  await user.click(await screen.findByRole('button', { name: 'Add Palpayasam' }))
  expect(screen.getByRole('dialog', { name: 'Replace your cart?' })).toBeInTheDocument()
  return user
}

test('keeping the cart leaves it unchanged', async () => {
  const user = await addFromSecondTemple()

  await user.click(screen.getByRole('button', { name: 'Keep my cart' }))
  await user.click(screen.getByRole('link', { name: 'View cart' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByText('Aravana')).toBeInTheDocument()
  expect(screen.queryByText('Palpayasam')).not.toBeInTheDocument()
})

test('replacing the cart keeps only the new item', async () => {
  const user = await addFromSecondTemple()

  await user.click(screen.getByRole('button', { name: 'Replace cart' }))
  await user.click(screen.getByRole('link', { name: 'View cart' }))

  expect(screen.getByText('Palpayasam')).toBeInTheDocument()
  expect(screen.queryByText('Aravana')).not.toBeInTheDocument()
})
