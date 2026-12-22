import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { OrderToken } from '../components/OrderToken'
import { readConfirmation } from '../utils/confirmation'

export function ConfirmationPage() {
  const confirmation = readConfirmation(useLocation().state)
  const navigate = useNavigate()
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => headingRef.current?.focus(), [])

  return (
    <>
      <h1 ref={headingRef} tabIndex={-1} className="mb-4 text-4xl lg:text-5xl">
        {confirmation ? 'Order placed' : 'No order to show'}
      </h1>
      {confirmation ? (
        <>
          <p className="mb-5 text-lg">Give this order number at the counter when you collect.</p>
          <OrderToken confirmation={confirmation} />
          <Button onClick={() => navigate('/')} className="mt-6 w-full sm:w-auto">
            Order more prasadam
          </Button>
        </>
      ) : (
        <EmptyState
          message="Your order number appears here after you place an order."
          action={{ label: 'Choose prasadam', onClick: () => navigate('/') }}
        />
      )}
    </>
  )
}
