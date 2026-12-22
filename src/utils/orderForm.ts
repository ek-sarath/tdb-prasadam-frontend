import { z } from 'zod'
import type { Counter } from '../types'
import { toLocalIsoDate } from './date'

const NAME_MIN_LENGTH = 2
const NAME_MAX_LENGTH = 80

export function normalisePhone(input: string): string {
  return input.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '')
}

export function buildOrderFormSchema(counters: Counter[]) {
  return z.object({
    devoteeName: z
      .string()
      .trim()
      .min(NAME_MIN_LENGTH, "Enter the devotee's name")
      .max(NAME_MAX_LENGTH, `Use ${NAME_MAX_LENGTH} characters or fewer`),
    phone: z
      .string()
      .transform(normalisePhone)
      .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9')),
    counterId: z
      .string()
      .refine((id) => counters.some((counter) => counter.id === id), 'Choose a collection counter'),
    collectionDate: z
      .string()
      .min(1, 'Choose a collection date')
      .pipe(
        z.iso
          .date('Enter a date with a four-digit year')
          .refine((date) => date >= toLocalIsoDate(new Date()), 'Choose today or a later date'),
      ),
  })
}
