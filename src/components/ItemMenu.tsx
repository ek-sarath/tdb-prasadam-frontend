import type { PrasadamItem } from '../types'
import { formatRupees } from '../utils/money'
import { QuantityStepper } from './QuantityStepper'

type ItemMenuProps = {
  items: PrasadamItem[]
  quantityOf: (itemId: string) => number
  onAdd: (item: PrasadamItem) => void
  onQuantityChange: (itemId: string, quantity: number) => void
}

export function ItemMenu({ items, quantityOf, onAdd, onQuantityChange }: ItemMenuProps) {
  function changeQuantity(item: PrasadamItem, quantity: number) {
    if (quantityOf(item.id) === 0) onAdd(item)
    else onQuantityChange(item.id, quantity)
  }

  return (
    <ul aria-label="Prasadam items" className="menu-scroll divide-y-2 divide-leaf-tint">
      {items.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 py-3">
          <span className="flex w-full items-baseline gap-3 sm:w-auto sm:flex-1">
            <span className="text-xl font-semibold wrap-anywhere">{item.name}</span>
            <span aria-hidden="true" className="min-w-6 flex-1 border-b-4 border-dotted border-edge" />
            <span className="font-display text-3xl font-bold text-leaf tabular-nums">
              {formatRupees(item.price)}
            </span>
          </span>
          <span className="flex justify-end sm:w-36">
            <QuantityStepper
              itemName={item.name}
              quantity={quantityOf(item.id)}
              onChange={(quantity) => changeQuantity(item, quantity)}
            />
          </span>
        </li>
      ))}
    </ul>
  )
}
