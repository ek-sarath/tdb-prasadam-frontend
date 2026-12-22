export const ORDER_STATUSES = ['Pending', 'Collected', 'Cancelled'] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type Temple = {
  id: string
  name: string
  place: string
}

export type PrasadamItem = {
  id: string
  templeId: string
  name: string
  price: number
  isActive: boolean
}

export type Counter = {
  id: string
  templeId: string
  name: string
}

export type OrderLine = {
  itemId: string
  name: string
  price: number
  quantity: number
}

export type Cart = {
  templeId: string
  templeName: string
  lines: OrderLine[]
}

export type OrderFormValues = {
  devoteeName: string
  phone: string
  counterId: string
  collectionDate: string
}

export type Order = {
  id: string
  templeId: string
  counterId: string
  counterName: string
  devoteeName: string
  phone: string
  collectionDate: string
  lines: OrderLine[]
  total: number
  status: OrderStatus
}

export type OrderRequest = {
  requestId: string
  templeId: string
  counterId: string
  devoteeName: string
  phone: string
  collectionDate: string
  lines: { itemId: string; quantity: number }[]
}

export type OrderQuery = {
  collectionDate?: string
  status?: OrderStatus
  phone?: string
  page: number
  pageSize: number
}

export type OrderPage = {
  orders: Order[]
  totalCount: number
  page: number
  pageCount: number
}
