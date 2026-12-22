import type {
  Counter,
  Order,
  OrderLine,
  OrderPage,
  OrderQuery,
  OrderRequest,
  PrasadamItem,
  Temple,
} from '../types'
import { calculateTotal } from '../utils/money'
import { MAX_QUANTITY, MIN_QUANTITY } from '../utils/cart'
import { buildOrderFormSchema } from '../utils/orderForm'
import { simulateNetwork } from './network'
import { buildOrders, counters, items, temples } from './seed'

const orders: Order[] = buildOrders(new Date())
const ordersByRequest = new Map<string, Order>()

export function getTemples(): Promise<Temple[]> {
  return simulateNetwork(() => temples)
}

export function getItems(templeId: string): Promise<PrasadamItem[]> {
  return simulateNetwork(() => items.filter((item) => item.templeId === templeId))
}

export function getCounters(templeId: string): Promise<Counter[]> {
  return simulateNetwork(() => counters.filter((counter) => counter.templeId === templeId))
}

function buildOrderLine(templeId: string, itemId: string, quantity: number): OrderLine {
  const item = items.find((candidate) => candidate.id === itemId && candidate.templeId === templeId)
  if (!item?.isActive) throw new Error('An item in this order is not available')
  if (!Number.isInteger(quantity) || quantity < MIN_QUANTITY || quantity > MAX_QUANTITY) {
    throw new Error(`Quantity must be from ${MIN_QUANTITY} to ${MAX_QUANTITY}`)
  }
  return { itemId, name: item.name, price: item.price, quantity }
}

function nextOrderId(): string {
  const lastNumber = Math.max(...orders.map((order) => Number(order.id.replace('TDB-', ''))))
  return `TDB-${lastNumber + 1}`
}

function addOrder(request: OrderRequest): Order {
  const { requestId, templeId } = request
  const existingOrder = ordersByRequest.get(requestId)
  if (existingOrder) return existingOrder

  const templeCounters = counters.filter((counter) => counter.templeId === templeId)
  const details = buildOrderFormSchema(templeCounters).parse(request)
  const counter = templeCounters.find(({ id }) => id === details.counterId)
  if (!counter) throw new Error('This counter does not belong to the temple')
  if (request.lines.length === 0) throw new Error('An order needs at least one item')

  const lines = request.lines.map(({ itemId, quantity }) => buildOrderLine(templeId, itemId, quantity))
  const order: Order = {
    id: nextOrderId(),
    templeId,
    ...details,
    counterName: counter.name,
    lines,
    total: calculateTotal(lines),
    status: 'Pending',
  }
  orders.push(order)
  ordersByRequest.set(requestId, order)
  return order
}

export function createOrder(request: OrderRequest): Promise<Order> {
  return simulateNetwork(() => addOrder(request))
}

function findOrders({ collectionDate, status, phone, page, pageSize }: OrderQuery): OrderPage {
  const matches = orders
    .filter((order) => !collectionDate || order.collectionDate === collectionDate)
    .filter((order) => !status || order.status === status)
    .filter((order) => !phone || order.phone.includes(phone))
    .sort((a, b) => b.collectionDate.localeCompare(a.collectionDate) || b.id.localeCompare(a.id))

  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize))
  const currentPage = Math.min(Math.max(1, page), pageCount)
  const start = (currentPage - 1) * pageSize

  return {
    orders: matches.slice(start, start + pageSize),
    totalCount: matches.length,
    page: currentPage,
    pageCount,
  }
}

export function getOrders(query: OrderQuery): Promise<OrderPage> {
  return simulateNetwork(() => findOrders(query))
}

function markCancelled(orderId: string): Order {
  const order = orders.find((candidate) => candidate.id === orderId)
  if (!order) throw new Error('Order not found')
  if (order.status !== 'Pending') throw new Error('Only pending orders can be cancelled')
  order.status = 'Cancelled'
  return order
}

export function cancelOrder(orderId: string): Promise<Order> {
  return simulateNetwork(() => markCancelled(orderId))
}
