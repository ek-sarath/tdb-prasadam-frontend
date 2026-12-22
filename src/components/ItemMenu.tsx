import type { PrasadamItem } from '../types'
import { formatRupees } from '../utils/money'

type ItemMenuProps = {
  items: PrasadamItem[]
}

export function ItemMenu({ items }: ItemMenuProps) {
  return (
    <ul aria-label="Prasadam items" className="menu-scroll divide-y-2 divide-leaf-tint">
      {items.map((item) => (
        <li key={item.id} className="flex items-baseline gap-3 py-3">
          <span className="text-xl font-semibold wrap-anywhere">{item.name}</span>
          <span aria-hidden="true" className="min-w-6 flex-1 border-b-4 border-dotted border-edge" />
          <span className="font-display text-3xl font-bold text-leaf tabular-nums">
            {formatRupees(item.price)}
          </span>
        </li>
      ))}
    </ul>
  )
}
