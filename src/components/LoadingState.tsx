type LoadingStateProps = {
  message: string
}

const PLACEHOLDER_ROWS = ['w-3/5', 'w-4/5', 'w-1/2', 'w-2/3']

export function LoadingState({ message }: LoadingStateProps) {
  return (
    <div role="status" className="space-y-5 py-4">
      <p className="text-lg font-semibold">{message}</p>
      {PLACEHOLDER_ROWS.map((width) => (
        <div key={width} className={`h-8 animate-pulse rounded-control bg-leaf-tint ${width}`} />
      ))}
    </div>
  )
}
