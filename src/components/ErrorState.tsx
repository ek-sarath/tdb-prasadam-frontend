import { Button } from './Button'

type ErrorStateProps = {
  message: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="my-4 rounded-control border-l-8 border-danger bg-danger-tint p-5">
      <p className="mb-4 text-lg font-semibold text-danger">{message}</p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  )
}
