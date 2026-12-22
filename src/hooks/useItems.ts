import { skipToken, useQuery } from '@tanstack/react-query'
import { getItems } from '../api/prasadamApi'

export function useItems(templeId: string | undefined) {
  return useQuery({
    queryKey: ['items', templeId],
    queryFn: templeId ? () => getItems(templeId) : skipToken,
  })
}
