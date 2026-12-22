import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import { App } from './App'
import { AppProviders } from './AppProviders'

test('shows the home page at the root address', () => {
  render(
    <AppProviders>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </AppProviders>,
  )

  expect(screen.getByRole('heading', { name: 'Prasadam pre-order' })).toBeInTheDocument()
})
