import { onlineManager } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { networkConfig } from '../api/network'
import { renderApp } from '../test/renderApp'

afterEach(() => onlineManager.setOnline(true))

const searchField = () => screen.getByRole('searchbox', { name: 'Search prasadam' })

test('shows the items of the first temple with their prices', async () => {
  renderApp()

  expect(await screen.findByText('Aravana')).toBeInTheDocument()
  expect(screen.getByText('₹100')).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: /Sabarimala/ })).toBeChecked()
})

test('hides inactive items', async () => {
  renderApp()

  await screen.findByText('Aravana')
  expect(screen.queryByText('Ellunda')).not.toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(7)
})

test('switches to another temple', async () => {
  const user = renderApp()

  await user.click(await screen.findByRole('radio', { name: /Ambalapuzha/ }))

  expect(await screen.findByText('Palpayasam')).toBeInTheDocument()
  expect(screen.queryByText('Unniyappam')).not.toBeInTheDocument()
})

test('opens the temple named in the address', async () => {
  renderApp('/?temple=ambalapuzha')

  expect(await screen.findByText('Palpayasam')).toBeInTheDocument()
})

test('falls back to the first temple when the address names an unknown one', async () => {
  renderApp('/?temple=unknown')

  expect(await screen.findByRole('radio', { name: /Sabarimala/ })).toBeChecked()
})

test.each(['ara', '  ARA '])('typing "%s" shows Aravana and hides other items', async (text) => {
  const user = renderApp()
  await screen.findByText('Appam')

  await user.type(searchField(), text)

  expect(screen.getByText('Aravana')).toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
})

test('says when nothing matches and can clear the search', async () => {
  const user = renderApp()
  await screen.findByText('Aravana')

  await user.type(searchField(), 'laddu')
  expect(screen.getByText('No prasadam matches “laddu”.')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Clear search' }))
  expect(screen.getByText('Aravana')).toBeInTheDocument()
  expect(searchField()).toHaveFocus()
})

test('says that items are loading', async () => {
  renderApp()

  expect(screen.getByText('Loading prasadam items…')).toBeInTheDocument()
  await screen.findByText('Aravana')
  expect(screen.queryByText('Loading prasadam items…')).not.toBeInTheDocument()
})

test('shows an error when temples fail to load, and trying again works', async () => {
  networkConfig.failureRate = 1
  const user = renderApp()
  expect(await screen.findByRole('alert')).toHaveTextContent('We could not load the prasadam items.')

  networkConfig.failureRate = 0
  await user.click(screen.getByRole('button', { name: 'Try again' }))

  expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  expect(await screen.findByText('Aravana')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('recovers when only the items fail to load', async () => {
  const user = renderApp()
  await screen.findByText('Aravana')

  networkConfig.failureRate = 1
  await user.click(screen.getByRole('radio', { name: /Ambalapuzha/ }))
  await screen.findByRole('alert')

  networkConfig.failureRate = 0
  await user.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('Palpayasam')).toBeInTheDocument()
})

test('loads the items of another temple while the browser is offline', async () => {
  const user = renderApp()
  await screen.findByText('Aravana')

  onlineManager.setOnline(false)
  await user.click(screen.getByRole('radio', { name: /Ambalapuzha/ }))

  expect(await screen.findByText('Palpayasam')).toBeInTheDocument()
})

test('shows an error with Try again when opened offline and the call fails', async () => {
  onlineManager.setOnline(false)
  networkConfig.failureRate = 1
  renderApp()

  expect(await screen.findByRole('alert')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
})
