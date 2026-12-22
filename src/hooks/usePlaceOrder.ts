import { useMutation } from '@tanstack/react-query'
import { useRef } from 'react'
import { createOrder } from '../api/prasadamApi'
import type { Order, OrderRequest } from '../types'

type OrderDetails = Omit<OrderRequest, 'requestId'>

export function usePlaceOrder(onPlaced: (order: Order) => void) {
  const isInFlight = useRef(false)
  const lastRequest = useRef({ fingerprint: '', requestId: '' })
  const { mutate, reset, isPending, isError } = useMutation({
    mutationFn: createOrder,
    onSuccess: onPlaced,
    onSettled: () => {
      isInFlight.current = false
    },
  })

  function placeOrder(details: OrderDetails) {
    if (isInFlight.current) return
    isInFlight.current = true

    const fingerprint = JSON.stringify(details)
    if (fingerprint !== lastRequest.current.fingerprint) {
      lastRequest.current = { fingerprint, requestId: crypto.randomUUID() }
    }
    mutate({ ...details, requestId: lastRequest.current.requestId })
  }

  return { placeOrder, isPlacing: isPending, hasFailed: isError, dismissFailure: reset }
}
