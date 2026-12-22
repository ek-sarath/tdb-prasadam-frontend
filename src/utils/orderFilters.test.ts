import { expect, test } from 'vitest'
import { cleanPhoneSearch, readFilters, readPage, writeParams } from './orderFilters'

test.each([
  ['90000 00000', '9000000000'],
  ['+91 90000-00000', '9000000000'],
  ['919000000000', '9000000000'],
  ['09000000000', '9000000000'],
  ['9123', '9123'],
  ['024', '024'],
  ['abc', ''],
])('cleans phone search "%s" to "%s"', (text, expected) => {
  expect(cleanPhoneSearch(text)).toBe(expected)
})

test('filters and page survive being written to the address and read back', () => {
  const filters = { collectionDate: '2026-12-22', status: 'Pending' as const, phone: '9000' }
  const params = writeParams(filters, 3)

  expect(readFilters(params)).toEqual(filters)
  expect(readPage(params)).toBe(3)
})

test('ignores values in the address that are not valid', () => {
  const params = new URLSearchParams('date=2026-02-31&status=Lost&phone=abc&page=-2')

  expect(readFilters(params)).toEqual({})
  expect(readPage(params)).toBe(1)
})
