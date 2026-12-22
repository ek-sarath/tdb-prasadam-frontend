import { useId, type ReactNode } from 'react'

type FieldAttributes = {
  id: string
  className: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

type FormFieldProps = {
  label: string
  error: string | undefined
  children: (attributes: FieldAttributes) => ReactNode
}

export function FormField({ label, error, children }: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-lg font-semibold">
        {label}
      </label>
      {children({
        id,
        className:
          'min-h-12 w-full rounded-control border-2 border-edge bg-surface px-4 text-lg aria-invalid:border-danger aria-invalid:bg-danger-tint disabled:cursor-not-allowed disabled:bg-leaf-tint',
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} role="alert" className="mt-1 font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
