import { useSearchParams } from 'react-router'
import { readFilters, readPage, writeParams, type OrderFilters } from '../utils/orderFilters'

export function useOrderFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = readFilters(searchParams)

  return {
    filters,
    page: readPage(searchParams),
    setFilters: (nextFilters: OrderFilters) =>
      setSearchParams(writeParams(nextFilters, 1), { replace: true }),
    setPage: (nextPage: number) => setSearchParams(writeParams(filters, nextPage)),
  }
}
