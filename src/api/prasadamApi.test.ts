import { describe, expect, test } from 'vitest'
import type { OrderRequest } from '../types'
import { addDays, toLocalIsoDate } from '../utils/date'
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

describe('creating an order', () => {
  const request: OrderRequest = {
    requestId: 'request-1',
    templeId: 'sabarimala',
    counterId: 'sab-main',
    devoteeName: 'Lakshmi Nair',
    phone: '9000000000',
    collectionDate: toLocalIsoDate(new Date()),
    lines: [
      { itemId: 'sab-aravana', quantity: 2 },
      { itemId: 'sab-appam', quantity: 1 },
    ],
  }

  test('prices the order from the stored items', async () => {
    const order = await createOrder({ ...request, requestId: 'priced' })

    expect(order.total).toBe(250)
    expect(order.status).toBe('Pending')
  })

  test('returns the same order when a request is repeated', async () => {
    const { totalCount } = await getOrders(allOrders)

    const first = await createOrder({ ...request, requestId: 'repeated' })
    const second = await createOrder({ ...request, requestId: 'repeated' })

    expect(second).toEqual(first)
    expect((await getOrders(allOrders)).totalCount).toBe(totalCount + 1)
  })

  test.each<[string, Partial<OrderRequest>]>([
    ['an empty name', { devoteeName: '' }],
    ['a blank name', { devoteeName: '   ' }],
    ['an empty phone number', { phone: '' }],
    ['an invalid phone number', { phone: '12345' }],
    ['a past date', { collectionDate: toLocalIsoDate(addDays(new Date(), -1)) }],
    ['a date with a five-digit year', { collectionDate: '20260-12-22' }],
    ['a date that is not a date', { collectionDate: 'tomorrow' }],
    ["another temple's counter", { counterId: 'amb-east' }],
    ['no items', { lines: [] }],
    ['an unknown item', { lines: [{ itemId: 'unknown', quantity: 1 }] }],
    ['a quantity of 0', { lines: [{ itemId: 'sab-aravana', quantity: 0 }] }],
    ['a quantity above 20', { lines: [{ itemId: 'sab-aravana', quantity: 21 }] }],
  ])('rejects %s and adds no order', async (label, change) => {
    const { totalCount } = await getOrders(allOrders)

    await expect(createOrder({ ...request, requestId: label, ...change })).rejects.toThrow()

    expect((await getOrders(allOrders)).totalCount).toBe(totalCount)
  })
})
