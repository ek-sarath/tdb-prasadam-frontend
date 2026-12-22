const longDateFormatter = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full' })

export function formatLongDate(isoDate: string): string {
  return longDateFormatter.format(new Date(`${isoDate}T00:00:00`))
}

export function toLocalIsoDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function isIsoDate(text: string): boolean {
  return toLocalIsoDate(new Date(`${text}T00:00:00`)) === text
}

const weekdayFormatter = new Intl.DateTimeFormat('en-IN', { weekday: 'short' })
const monthFormatter = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' })

export function splitDate(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00`)
  return {
    weekday: weekdayFormatter.format(date),
    day: date.getDate(),
    monthAndYear: monthFormatter.format(date),
  }
}
