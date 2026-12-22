import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { EmptyState } from '../components/EmptyState'
import { ErrorState } from '../components/ErrorState'
import { ItemMenu } from '../components/ItemMenu'
import { LoadingState } from '../components/LoadingState'
import { SearchField } from '../components/SearchField'
import { TemplePicker } from '../components/TemplePicker'
import { useItems } from '../hooks/useItems'
import { useTemples } from '../hooks/useTemples'
import { matchesSearch } from '../utils/search'

export function ItemsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchText, setSearchText] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const templesQuery = useTemples()
  const temples = templesQuery.data ?? []
  const selectedTemple =
    temples.find((temple) => temple.id === searchParams.get('temple')) ?? temples.at(0)
  const itemsQuery = useItems(selectedTemple?.id)

  const activeItems = itemsQuery.data?.filter((item) => item.isActive) ?? []
  const visibleItems = activeItems.filter((item) => matchesSearch(item.name, searchText))
  const failedQuery = [templesQuery, itemsQuery].find((query) => query.isLoadingError)
  const isLoading = [templesQuery, itemsQuery].some((query) => query.isFetching && !query.data)

  function selectTemple(templeId: string) {
    setSearchParams({ temple: templeId }, { replace: true })
  }

  function retry() {
    headingRef.current?.focus()
    void failedQuery?.refetch()
  }

  function clearSearch() {
    setSearchText('')
    searchRef.current?.focus()
  }

  function renderMenu() {
    if (isLoading) return <LoadingState message="Loading prasadam items…" />
    if (failedQuery) {
      return <ErrorState message="We could not load the prasadam items." onRetry={retry} />
    }
    if (activeItems.length === 0) {
      return <EmptyState message="This temple has no prasadam to order right now." />
    }
    if (visibleItems.length === 0) {
      return (
        <EmptyState
          message={`No prasadam matches “${searchText.trim()}”.`}
          action={{ label: 'Clear search', onClick: clearSearch }}
        />
      )
    }
    return <ItemMenu items={visibleItems} />
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[20rem_1fr] lg:gap-10">
      <div className="space-y-6">
        {temples.length > 0 && (
          <>
            <TemplePicker
              temples={temples}
              selectedId={selectedTemple?.id}
              onSelect={selectTemple}
            />
            <SearchField
              ref={searchRef}
              label="Search prasadam"
              value={searchText}
              onChange={setSearchText}
            />
          </>
        )}
      </div>
      <section
        aria-labelledby="menu-heading"
        className="overflow-hidden rounded-control border-2 border-leaf bg-surface lg:flex lg:max-h-menu lg:flex-col"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 bg-turmeric px-5 py-3">
          <h1 ref={headingRef} id="menu-heading" tabIndex={-1} className="text-2xl lg:text-3xl">
            {selectedTemple ? `Prasadam at ${selectedTemple.place}` : 'Prasadam'}
          </h1>
          <p role="status" className="font-semibold">
            {itemsQuery.data && `${visibleItems.length} of ${activeItems.length} items`}
          </p>
        </div>
        <div key={selectedTemple?.id} className="px-5 py-2 lg:flex lg:min-h-0 lg:flex-col">
          {renderMenu()}
        </div>
      </section>
    </div>
  )
}
