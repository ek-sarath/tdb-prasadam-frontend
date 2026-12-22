import { ORDER_STATUSES, type OrderQuery } from '../types'
import { isIsoDate } from './date'

export type OrderFilters = Omit<OrderQuery, 'page' | 'pageSize'>

export function cleanPhoneSearch(text: string): string {
  return text
    .replace(/[^\d+]/g, '')
    .replace(/^(\+91|(0|91)(?=\d{10}$))/, '')
    .replaceAll('+', '')
}

export function readFilters(params: URLSearchParams): OrderFilters {
  const date = params.get('date') ?? ''
  return {
    collectionDate: isIsoDate(date) ? date : undefined,
    status: ORDER_STATUSES.find((status) => status === params.get('status')),
    phone: cleanPhoneSearch(params.get('phone') ?? '') || undefined,
  }
}

export function readPage(params: URLSearchParams): number {
  const page = Number(params.get('page'))
  return Number.isSafeInteger(page) && page > 0 ? page : 1
}

export function writeParams(filters: OrderFilters, page: number): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.collectionDate) params.set('date', filters.collectionDate)
  if (filters.status) params.set('status', filters.status)
  if (filters.phone) params.set('phone', filters.phone)
  if (page > 1) params.set('page', String(page))
  return params
}
