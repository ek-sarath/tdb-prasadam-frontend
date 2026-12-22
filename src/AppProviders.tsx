import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { CartProvider } from './components/CartProvider'
import { PlaceOrderProvider } from './components/PlaceOrderProvider'

type AppProvidersProps = {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, networkMode: 'always' },
          mutations: { retry: false, networkMode: 'always' },
        },
      }),
  )

  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <PlaceOrderProvider>{children}</PlaceOrderProvider>
      </CartProvider>
    </QueryClientProvider>
  )
}
