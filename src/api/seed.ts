import type { Counter, Order, OrderLine, OrderStatus, PrasadamItem, Temple } from '../types'
import { addDays, toLocalIsoDate } from '../utils/date'
import { calculateTotal } from '../utils/money'

const ORDER_COUNT = 50
const FIRST_ORDER_NUMBER = 1001
const DAYS_COVERED = 11
const DAYS_BEFORE_TODAY = 4

export const temples: Temple[] = [
  { id: 'sabarimala', name: 'Sree Dharma Sastha Temple', place: 'Sabarimala' },
  { id: 'ambalapuzha', name: 'Sree Krishna Swamy Temple', place: 'Ambalapuzha' },
]

export const items: PrasadamItem[] = [
  { id: 'sab-aravana', templeId: 'sabarimala', name: 'Aravana', price: 100, isActive: true },
  { id: 'sab-appam', templeId: 'sabarimala', name: 'Appam', price: 50, isActive: true },
  { id: 'sab-unniyappam', templeId: 'sabarimala', name: 'Unniyappam', price: 40, isActive: true },
  { id: 'sab-ney-payasam', templeId: 'sabarimala', name: 'Ney Payasam', price: 80, isActive: true },
  { id: 'sab-panchamritham', templeId: 'sabarimala', name: 'Panchamritham', price: 125, isActive: true },
  { id: 'sab-modakam', templeId: 'sabarimala', name: 'Modakam', price: 60, isActive: true },
  { id: 'sab-vellanivedyam', templeId: 'sabarimala', name: 'Vella Nivedyam', price: 30, isActive: true },
  { id: 'sab-ellunda', templeId: 'sabarimala', name: 'Ellunda', price: 35, isActive: false },
  { id: 'sab-malar', templeId: 'sabarimala', name: 'Malar Nivedyam', price: 25, isActive: false },
  { id: 'amb-palpayasam', templeId: 'ambalapuzha', name: 'Palpayasam', price: 160, isActive: true },
  { id: 'amb-aravana', templeId: 'ambalapuzha', name: 'Aravana', price: 110, isActive: true },
  { id: 'amb-appam', templeId: 'ambalapuzha', name: 'Appam', price: 45, isActive: true },
  { id: 'amb-ada-pradhaman', templeId: 'ambalapuzha', name: 'Ada Pradhaman', price: 140, isActive: true },
  { id: 'amb-thrimadhuram', templeId: 'ambalapuzha', name: 'Thrimadhuram', price: 50, isActive: true },
  { id: 'amb-aval', templeId: 'ambalapuzha', name: 'Aval Nivedyam', price: 40, isActive: true },
  { id: 'amb-neyyappam', templeId: 'ambalapuzha', name: 'Neyyappam', price: 55, isActive: true },
  { id: 'amb-venna', templeId: 'ambalapuzha', name: 'Venna Nivedyam', price: 70, isActive: true },
  { id: 'amb-kadala-payasam', templeId: 'ambalapuzha', name: 'Kadala Payasam', price: 90, isActive: false },
]

export const counters: Counter[] = [
  { id: 'sab-main', templeId: 'sabarimala', name: 'Main Counter' },
  { id: 'sab-pampa', templeId: 'sabarimala', name: 'Pampa Counter' },
  { id: 'amb-east', templeId: 'ambalapuzha', name: 'East Gate Counter' },
  { id: 'amb-west', templeId: 'ambalapuzha', name: 'West Gate Counter' },
]

const devoteeNames = [
  'Lakshmi Nair',
  'Suresh Kumar',
  'Anjali Menon',
  'Rajeev Pillai',
  'Devika Krishnan',
  'Vishnu Prasad',
  'Meera Varma',
  'Gopalan Unnithan',
  'Sreeja Mohan',
]

function pickByIndex<Value>(values: Value[], index: number): Value {
  return values[index % values.length]
}

function buildStatus(index: number, dayOffset: number): OrderStatus {
  if (index % 7 === 3) return 'Cancelled'
  return dayOffset < 0 ? 'Collected' : 'Pending'
}

function buildLines(templeItems: PrasadamItem[], index: number): OrderLine[] {
  const lineCount = 1 + (index % 3)
  return Array.from({ length: lineCount }, (_, lineIndex) => {
    const item = pickByIndex(templeItems, index + lineIndex)
    return {
      itemId: item.id,
      name: item.name,
      price: item.price,
      quantity: 1 + ((index + lineIndex) % 4),
    }
  })
}

export function buildOrders(today: Date): Order[] {
  return Array.from({ length: ORDER_COUNT }, (_, index) => {
    const temple = pickByIndex(temples, index)
    const templeCounters = counters.filter((counter) => counter.templeId === temple.id)
    const templeItems = items.filter((item) => item.templeId === temple.id && item.isActive)
    const counter = pickByIndex(templeCounters, Math.floor(index / temples.length))
    const dayOffset = (index % DAYS_COVERED) - DAYS_BEFORE_TODAY
    const lines = buildLines(templeItems, index)

    return {
      id: `TDB-${FIRST_ORDER_NUMBER + index}`,
      templeId: temple.id,
      counterId: counter.id,
      counterName: counter.name,
      devoteeName: pickByIndex(devoteeNames, index),
      phone: String(9000000000 + index * 7654321),
      collectionDate: toLocalIsoDate(addDays(today, dayOffset)),
      lines,
      total: calculateTotal(lines),
      status: buildStatus(index, dayOffset),
    }
  })
}
