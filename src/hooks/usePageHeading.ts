import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

const APP_NAME = 'Prasadam pre-order'
const FIRST_LOCATION_KEY = 'default'

export function usePageHeading(title: string) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { key } = useLocation()
  const [hasNavigatedHere] = useState(key !== FIRST_LOCATION_KEY)

  useEffect(() => {
    document.title = `${title} | ${APP_NAME}`
  }, [title])

  useEffect(() => {
    if (!hasNavigatedHere) return
    document.documentElement.scrollTop = 0
    headingRef.current?.focus()
  }, [hasNavigatedHere])

  return headingRef
}
