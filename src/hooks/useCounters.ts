import { skipToken, useQuery } from '@tanstack/react-query'
import { getCounters } from '../api/prasadamApi'

export function useCounters(templeId: string | undefined) {
  return useQuery({
    queryKey: ['counters', templeId],
    queryFn: templeId ? () => getCounters(templeId) : skipToken,
  })
}
