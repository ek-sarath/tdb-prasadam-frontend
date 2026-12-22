import { screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderApp } from './test/renderApp'

test('shows the items page at the root address', async () => {
  renderApp()

  expect(screen.getByRole('link', { name: 'Prasadam pre-order' })).toBeInTheDocument()
  expect(await screen.findByRole('heading', { name: 'Prasadam at Sabarimala' })).toBeInTheDocument()
})
