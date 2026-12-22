type PricedLine = {
  price: number
  quantity: number
}

const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatRupees(amount: number): string {
  return rupeeFormatter.format(amount)
}

export function calculateTotal(lines: PricedLine[]): number {
  return lines.reduce((total, line) => total + line.price * line.quantity, 0)
}
