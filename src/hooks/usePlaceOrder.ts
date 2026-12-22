import { useMutation } from '@tanstack/react-query'
import { useRef } from 'react'
import { createOrder } from '../api/prasadamApi'
import type { Order, OrderRequest } from '../types'

type OrderDetails = Omit<OrderRequest, 'requestId'>

export function usePlaceOrder(onPlaced: (order: Order, templeName: string) => void) {
  const isInFlight = useRef(false)
  const lastRequest = useRef({ fingerprint: '', requestId: '' })
  const { mutate, reset, isPending, isError } = useMutation({
    mutationFn: ({ request }: { request: OrderRequest; templeName: string }) => createOrder(request),
    onSuccess: (order, { templeName }) => onPlaced(order, templeName),
    onSettled: () => {
      isInFlight.current = false
    },
  })

  function placeOrder(details: OrderDetails, templeName: string) {
    if (isInFlight.current) return
    isInFlight.current = true

    const fingerprint = JSON.stringify(details)
    if (fingerprint !== lastRequest.current.fingerprint) {
      lastRequest.current = { fingerprint, requestId: crypto.randomUUID() }
    }
    mutate({ request: { ...details, requestId: lastRequest.current.requestId }, templeName })
  }

  return { placeOrder, isPlacing: isPending, hasFailed: isError, dismissFailure: reset }
}
