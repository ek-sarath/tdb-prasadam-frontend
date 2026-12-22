import { useEffect, useRef } from 'react'
import { useOutletContext } from 'react-router'

const APP_NAME = 'Prasadam pre-order'

export function usePageHeading(title: string) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const hasChangedPage = useOutletContext<boolean>()

  useEffect(() => {
    document.title = `${title} | ${APP_NAME}`
  }, [title])

  useEffect(() => {
    if (!hasChangedPage) return
    document.documentElement.scrollTop = 0
    headingRef.current?.focus()
  }, [hasChangedPage])

  return headingRef
}
