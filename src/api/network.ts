const DEFAULT_FAILURE_RATE = 0.1

export function parseFailureRate(value: string | undefined): number {
  if (!value?.trim()) return DEFAULT_FAILURE_RATE
  const rate = Number(value)
  return rate >= 0 && rate <= 1 ? rate : DEFAULT_FAILURE_RATE
}

export const networkConfig = {
  failureRate: parseFailureRate(import.meta.env.VITE_API_FAILURE_RATE),
  minDelayMs: 200,
  maxDelayMs: 1000,
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

export async function simulateNetwork<Result>(work: () => Result): Promise<Result> {
  const { failureRate, minDelayMs, maxDelayMs } = networkConfig
  await wait(minDelayMs + Math.random() * (maxDelayMs - minDelayMs))

  if (Math.random() < failureRate) {
    throw new Error('The network request failed')
  }

  return structuredClone(work())
}
