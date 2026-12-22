import { useId, type Ref } from 'react'

type SearchFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  inputMode?: 'search' | 'tel'
  ref?: Ref<HTMLInputElement>
}

export function SearchField({ label, value, onChange, inputMode = 'search', ref }: SearchFieldProps) {
  const inputId = useId()

  return (
    <div>
      <label htmlFor={inputId} className="mb-2 block font-display text-xl font-bold">
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        type="search"
        inputMode={inputMode}
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-12 w-full rounded-control border-2 border-edge bg-surface px-4 text-lg text-ink"
      />
    </div>
  )
}
