import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { CartSummary } from '../components/CartSummary'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { ErrorState } from '../components/ErrorState'
import { ItemMenu } from '../components/ItemMenu'
import { LoadingState } from '../components/LoadingState'
import { SearchField } from '../components/SearchField'
import { TemplePicker } from '../components/TemplePicker'
import { useCart } from '../hooks/useCart'
import { useItems } from '../hooks/useItems'
import { usePageHeading } from '../hooks/usePageHeading'
import { useTemples } from '../hooks/useTemples'
import type { PrasadamItem } from '../types'
import { belongsToAnotherTemple, getQuantity } from '../utils/cart'
import { matchesSearch } from '../utils/search'

export function ItemsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchText, setSearchText] = useState('')
  const [replacementItem, setReplacementItem] = useState<PrasadamItem | null>(null)
  const headingRef = usePageHeading('Choose prasadam')
  const searchRef = useRef<HTMLInputElement>(null)

  const { cart, addToCart, changeQuantity } = useCart()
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

  function addSelectedItem(item: PrasadamItem) {
    if (!selectedTemple) return
    if (belongsToAnotherTemple(cart, selectedTemple.id)) setReplacementItem(item)
    else addToCart(selectedTemple, item)
  }

  function replaceCart() {
    if (selectedTemple && replacementItem) addToCart(selectedTemple, replacementItem)
    setReplacementItem(null)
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
    return (
      <ItemMenu
        items={visibleItems}
        quantityOf={(itemId) => getQuantity(cart, itemId)}
        onAdd={addSelectedItem}
        onQuantityChange={changeQuantity}
      />
    )
  }

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[17rem_1fr_16rem] lg:items-start lg:gap-8">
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
      <CartSummary cart={cart} />
      {cart && replacementItem && (
        <ConfirmDialog
          title="Replace your cart?"
          confirmLabel="Replace cart"
          cancelLabel="Keep my cart"
          onConfirm={replaceCart}
          onCancel={() => setReplacementItem(null)}
        >
          An order is collected at one temple. Adding {replacementItem.name} removes the items you
          chose from {cart.templeName}.
        </ConfirmDialog>
      )}
    </div>
  )
}
