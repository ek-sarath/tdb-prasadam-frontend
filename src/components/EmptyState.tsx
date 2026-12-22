import { Button } from './Button'

type EmptyStateProps = {
  message: string
  action?: { label: string; onClick: () => void }
}

export function EmptyState({ message, action }: EmptyStateProps) {
  return (
    <div className="my-4 rounded-control bg-turmeric-tint p-5">
      <p className="mb-4 text-lg font-semibold wrap-anywhere last:mb-0">{message}</p>
      {action && <Button onClick={action.onClick}>{action.label}</Button>}
    </div>
  )
}
