import { useMutation } from '@tanstack/react-query'
import { useRef, type ReactNode } from 'react'
import { createOrder } from '../api/prasadamApi'
import { PlaceOrderContext, type OrderDetails } from '../hooks/PlaceOrderContext'
import type { Order } from '../types'
import { createRequestId } from '../utils/requestId'

type PlaceOrderProviderProps = {
  children: ReactNode
}

const noRequest = { fingerprint: '', requestId: '' }

export function PlaceOrderProvider({ children }: PlaceOrderProviderProps) {
  const isInFlight = useRef(false)
  const lastRequest = useRef(noRequest)
  const { mutate, reset, isPending, isError } = useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      lastRequest.current = noRequest
    },
    onSettled: () => {
      isInFlight.current = false
    },
  })

  function placeOrder(details: OrderDetails, onPlaced: (order: Order) => void) {
    if (isInFlight.current) return

    const fingerprint = JSON.stringify(details)
    if (fingerprint !== lastRequest.current.fingerprint) {
      lastRequest.current = { fingerprint, requestId: createRequestId() }
    }
    isInFlight.current = true
    mutate({ ...details, requestId: lastRequest.current.requestId }, { onSuccess: onPlaced })
  }

  return (
    <PlaceOrderContext
      value={{ placeOrder, isPlacing: isPending, hasFailed: isError, dismissFailure: reset }}
    >
      {children}
    </PlaceOrderContext>
  )
}
