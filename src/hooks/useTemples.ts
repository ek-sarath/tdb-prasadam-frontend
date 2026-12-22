import { useQuery } from '@tanstack/react-query'
import { getTemples } from '../api/prasadamApi'

export function useTemples() {
  return useQuery({ queryKey: ['temples'], queryFn: getTemples })
}
