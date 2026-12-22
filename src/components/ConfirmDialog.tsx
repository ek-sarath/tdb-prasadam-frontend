import { useId, useLayoutEffect, useRef, type ReactNode, type SyntheticEvent } from 'react'

type ConfirmDialogProps = {
  title: string
  children: ReactNode
  confirmLabel: string
  cancelLabel: string
  isBusy?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  cancelLabel,
  isBusy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const messageId = useId()

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  function keepOpenWhileBusy(event: SyntheticEvent) {
    if (isBusy) event.preventDefault()
  }

  function handleClose() {
    if (!dialogRef.current?.open) onCancel()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onCancel={keepOpenWhileBusy}
      onClose={handleClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-control border-t-8 border-turmeric bg-surface p-6 text-ink shadow-2xl backdrop:bg-ink/70"
    >
      <h2 id={titleId} className="mb-2 text-2xl">
        {title}
      </h2>
      <div id={messageId} className="mb-6 text-lg wrap-anywhere">
        {children}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={isBusy}
          onClick={onCancel}
          className="min-h-11 cursor-pointer rounded-control border-2 border-leaf px-5 py-2 text-lg font-semibold text-leaf hover:bg-leaf-tint disabled:cursor-wait disabled:opacity-70"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={isBusy}
          onClick={onConfirm}
          className="min-h-11 cursor-pointer rounded-control border-2 border-danger bg-danger px-5 py-2 text-lg font-semibold text-surface hover:bg-surface hover:text-danger disabled:cursor-wait disabled:opacity-70"
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
