import { describe, expect, test } from 'vitest'
import { networkConfig, parseFailureRate } from './network'
import { cancelOrder, createOrder, getCounters, getItems, getOrders, getTemples } from './prasadamApi'

const allOrders = { page: 1, pageSize: 100 }

describe('seed data', () => {
  test('has two temples, each with 8 to 10 items and at least 2 counters', async () => {
    const temples = await getTemples()
    expect(temples).toHaveLength(2)

    for (const temple of temples) {
      const items = await getItems(temple.id)
      expect(items.length).toBeGreaterThanOrEqual(8)
      expect(items.length).toBeLessThanOrEqual(10)
      expect(items.some((item) => !item.isActive)).toBe(true)
      expect((await getCounters(temple.id)).length).toBeGreaterThanOrEqual(2)
    }
  })

  test('has 50 orders', async () => {
    expect((await getOrders(allOrders)).totalCount).toBe(50)
  })
})

describe('network behaviour', () => {
  test('a failed call rejects and changes nothing', async () => {
    const before = await getOrders({ ...allOrders, status: 'Pending' })
    networkConfig.failureRate = 1
    await expect(cancelOrder(before.orders[0].id)).rejects.toThrow('The network request failed')
    networkConfig.failureRate = 0
    expect((await getOrders({ ...allOrders, status: 'Pending' })).totalCount).toBe(before.totalCount)
  })

  test('changing a result does not change the stored data', async () => {
    const [temple] = await getTemples()
    temple.name = 'Changed'
    expect((await getTemples())[0].name).not.toBe('Changed')
  })

  test.each([
    [undefined, 0.1],
    ['', 0.1],
    ['often', 0.1],
    ['5', 0.1],
    ['0', 0],
    ['0.5', 0.5],
  ])('reads failure rate %s as %s', (value, expected) => {
    expect(parseFailureRate(value)).toBe(expected)
  })
})

test('an order is priced from the stored items', async () => {
  const order = await createOrder({
    requestId: 'request-1',
    templeId: 'sabarimala',
    counterId: 'sab-main',
    devoteeName: 'Lakshmi Nair',
    phone: '9000000000',
    collectionDate: '2030-01-01',
    lines: [
      { itemId: 'sab-aravana', quantity: 2 },
      { itemId: 'sab-appam', quantity: 1 },
    ],
  })

  expect(order.total).toBe(250)
  expect(order.status).toBe('Pending')
})
