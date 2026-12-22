import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { Counter, OrderFormValues } from '../types'
import { toLocalIsoDate } from '../utils/date'
import { buildOrderFormSchema } from '../utils/orderForm'
import { Button } from './Button'
import { ErrorState } from './ErrorState'
import { FormField } from './FormField'

type OrderFormProps = {
  counters: Counter[]
  isLoadingCounters: boolean
  hasCounterError: boolean
  onRetryCounters: () => void
  isPlacing: boolean
  hasFailed: boolean
  onSubmit: (values: OrderFormValues) => void
}

export function OrderForm({
  counters,
  isLoadingCounters,
  hasCounterError,
  onRetryCounters,
  isPlacing,
  hasFailed,
  onSubmit,
}: OrderFormProps) {
  const { register, handleSubmit, setFocus, formState } = useForm<OrderFormValues>({
    resolver: zodResolver(buildOrderFormSchema(counters)),
    defaultValues: { devoteeName: '', phone: '', counterId: '', collectionDate: '' },
  })
  const { errors } = formState

  function retryCounters() {
    setFocus('counterId')
    onRetryCounters()
  }

  return (
    <form
      noValidate
      aria-labelledby="order-form-heading"
      onSubmit={handleSubmit((values) => onSubmit(values))}
      className="space-y-5"
    >
      <h2 id="order-form-heading" className="text-3xl">
        Collection details
      </h2>
      <fieldset disabled={isPlacing} className="min-w-0 space-y-5">
        <FormField label="Devotee's name" error={errors.devoteeName?.message}>
          {(attributes) => (
            <input type="text" autoComplete="name" {...attributes} {...register('devoteeName')} />
          )}
        </FormField>
        <FormField label="Phone number" error={errors.phone?.message}>
          {(attributes) => (
            <input type="tel" autoComplete="tel" {...attributes} {...register('phone')} />
          )}
        </FormField>
        <FormField label="Collection counter" error={errors.counterId?.message}>
          {(attributes) => (
            <select {...attributes} {...register('counterId')}>
              <option value="">{isLoadingCounters ? 'Loading counters…' : 'Choose a counter'}</option>
              {counters.map((counter) => (
                <option key={counter.id} value={counter.id}>
                  {counter.name}
                </option>
              ))}
            </select>
          )}
        </FormField>
        {hasCounterError && (
          <ErrorState message="We could not load the counters." onRetry={retryCounters} />
        )}
        <FormField label="Collection date" error={errors.collectionDate?.message}>
          {(attributes) => (
            <input
              type="date"
              min={toLocalIsoDate(new Date())}
              max="9999-12-31"
              {...attributes}
              {...register('collectionDate')}
            />
          )}
        </FormField>
      </fieldset>
      {hasFailed && (
        <p role="alert" className="rounded-control border-l-8 border-danger bg-danger-tint p-4 text-lg font-semibold text-danger">
          We couldn’t place your order. Your cart and details are still here. Try again.
        </p>
      )}
      <Button type="submit" aria-disabled={isPlacing} className="w-full">
        {isPlacing ? 'Placing order…' : 'Place order'}
      </Button>
    </form>
  )
}
