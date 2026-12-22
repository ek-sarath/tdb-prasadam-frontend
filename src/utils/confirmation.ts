import { z } from 'zod'

const confirmationSchema = z.object({
  orderId: z.string().min(1),
  templeName: z.string().min(1),
  counterName: z.string().min(1),
  collectionDate: z.iso.date(),
  total: z.int().nonnegative(),
})

export type Confirmation = z.infer<typeof confirmationSchema>

export function readConfirmation(state: unknown): Confirmation | null {
  return confirmationSchema.safeParse(state).data ?? null
}
