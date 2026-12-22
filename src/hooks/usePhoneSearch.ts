import { useEffect, useState } from 'react'
import { cleanPhoneSearch } from '../utils/orderFilters'

const TYPING_PAUSE_MS = 300

export function usePhoneSearch(appliedPhone: string, onSearch: (phone: string) => void) {
  const [text, setText] = useState(appliedPhone)
  const [lastAppliedPhone, setLastAppliedPhone] = useState(appliedPhone)
  const phone = cleanPhoneSearch(text)

  if (appliedPhone !== lastAppliedPhone) {
    setLastAppliedPhone(appliedPhone)
    if (appliedPhone !== phone) setText(appliedPhone)
  }

  useEffect(() => {
    if (phone === appliedPhone) return
    const timer = setTimeout(() => onSearch(phone), TYPING_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [phone, appliedPhone, onSearch])

  return { text, setText }
}
