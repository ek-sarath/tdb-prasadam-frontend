import { expect, test } from 'vitest'
import { items, temples } from '../api/seed'
import { addItem, countItems, getQuantity, MAX_QUANTITY, removeItem, setQuantity } from './cart'
import { calculateTotal } from './money'

const [temple, otherTemple] = temples
const [aravana, appam] = items

test('adding the same item again raises its quantity', () => {
  const cart = addItem(addItem(addItem(null, temple, aravana), temple, aravana), temple, appam)

  expect(getQuantity(cart, aravana.id)).toBe(2)
  expect(cart.lines).toHaveLength(2)
  expect(countItems(cart)).toBe(3)
  expect(calculateTotal(cart.lines)).toBe(250)
})

test('keeps the quantity between 1 and the limit', () => {
  const cart = addItem(null, temple, aravana)

  expect(getQuantity(setQuantity(cart, aravana.id, 0), aravana.id)).toBe(1)
  const fullCart = setQuantity(cart, aravana.id, MAX_QUANTITY + 5)
  expect(getQuantity(addItem(fullCart, temple, aravana), aravana.id)).toBe(MAX_QUANTITY)
})

test('removing the last item leaves no cart', () => {
  const cart = addItem(addItem(null, temple, aravana), temple, appam)
  const smallerCart = removeItem(cart, aravana.id)

  expect(smallerCart?.lines.map((line) => line.name)).toEqual(['Appam'])
  expect(removeItem(addItem(null, temple, aravana), aravana.id)).toBeNull()
})

test('an item from another temple starts a new cart', () => {
  const cart = addItem(addItem(null, temple, aravana), otherTemple, {
    ...aravana,
    id: 'other-aravana',
    templeId: otherTemple.id,
  })

  expect(cart.templeId).toBe(otherTemple.id)
  expect(cart.lines).toHaveLength(1)
})
