import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { networkConfig } from '../api/network'
import './dialogSupport'

beforeEach(() => {
  localStorage.clear()
  Object.assign(networkConfig, { failureRate: 0, minDelayMs: 0, maxDelayMs: 0 })
})

afterEach(cleanup)
