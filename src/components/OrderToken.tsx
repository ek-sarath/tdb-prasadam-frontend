import type { Confirmation } from '../utils/confirmation'
import { formatLongDate } from '../utils/date'
import { formatRupees } from '../utils/money'

type OrderTokenProps = {
  confirmation: Confirmation
}

export function OrderToken({ confirmation }: OrderTokenProps) {
  const { orderId, templeName, counterName, collectionDate, total } = confirmation

  return (
    <div className="token-edge grid bg-turmeric md:grid-cols-2">
      <dl className="flex flex-col justify-center px-5 pt-8 pb-5 lg:p-10">
        <dt className="text-xl font-semibold">Order number</dt>
        <dd className="font-display text-6xl leading-none font-bold whitespace-nowrap tabular-nums lg:text-8xl">
          {orderId}
        </dd>
      </dl>
      <dl className="space-y-4 border-t-4 border-dashed border-leaf px-5 py-6 md:border-t-0 md:border-l-4 lg:p-10">
        <div>
          <dt className="font-semibold">Collect from</dt>
          <dd className="text-2xl font-semibold">{counterName}</dd>
          <dd className="text-lg">{templeName}</dd>
        </div>
        <div>
          <dt className="font-semibold">Collection date</dt>
          <dd className="text-2xl font-semibold">{formatLongDate(collectionDate)}</dd>
        </div>
        <div>
          <dt className="font-semibold">Total</dt>
          <dd className="font-display text-4xl leading-none font-bold tabular-nums">
            {formatRupees(total)}
          </dd>
        </div>
      </dl>
    </div>
  )
}
