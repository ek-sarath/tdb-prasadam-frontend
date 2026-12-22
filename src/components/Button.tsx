import type { ButtonHTMLAttributes } from 'react'

export function Button({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`min-h-11 cursor-pointer rounded-control bg-turmeric px-5 py-2 text-lg font-semibold text-ink hover:bg-leaf hover:text-surface ${className}`}
      {...props}
    />
  )
}
