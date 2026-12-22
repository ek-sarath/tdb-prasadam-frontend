import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { counters } from '../api/seed'
import { buildOrderFormSchema } from './orderForm'

const validValues = {
  devoteeName: 'Lakshmi Nair',
  phone: '9876543210',
  counterId: counters[0].id,
  collectionDate: '2026-12-22',
}

function validate(changes: Partial<typeof validValues>) {
  return buildOrderFormSchema(counters).safeParse({ ...validValues, ...changes })
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 22, 0, 30))
})

afterEach(() => {
  vi.useRealTimers()
})

test('accepts today and later dates but not yesterday', () => {
  expect(validate({ collectionDate: '2026-12-22' }).success).toBe(true)
  expect(validate({ collectionDate: '2027-01-01' }).success).toBe(true)
  expect(validate({ collectionDate: '2026-12-21' }).error?.issues[0].message).toBe(
    'Choose today or a later date',
  )
})

test.each(['98765 43210', '+91 98765-43210', '09876543210'])('tidies the phone number %s', (phone) => {
  expect(validate({ phone }).data?.phone).toBe('9876543210')
})

test.each(['', '12345', '5876543210', '98765432101', 'phone'])('rejects the phone number "%s"', (phone) => {
  expect(validate({ phone }).success).toBe(false)
})

test('trims the name and rejects one made of spaces', () => {
  expect(validate({ devoteeName: '  Lakshmi Nair ' }).data?.devoteeName).toBe('Lakshmi Nair')
  expect(validate({ devoteeName: '   ' }).success).toBe(false)
})

test('rejects a counter that is not in the list', () => {
  expect(validate({ counterId: 'unknown' }).success).toBe(false)
})

test('rejects a date with an extra digit in the year', () => {
  expect(validate({ collectionDate: '20260-12-22' }).error?.issues[0].message).toBe(
    'Enter a date with a four-digit year',
  )
})

test('asks for a date when none is chosen', () => {
  expect(validate({ collectionDate: '' }).error?.issues[0].message).toBe('Choose a collection date')
})
