import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useCart } from '../hooks/useCart'
import { countItems } from '../utils/cart'
import { LeafPattern } from './LeafPattern'
import { SkipLink } from './SkipLink'

const MAIN_ID = 'main-content'

const navLinkClass =
  'inline-flex min-h-11 items-center rounded-control px-3 text-lg font-semibold text-surface underline decoration-turmeric decoration-2 underline-offset-4 hover:text-turmeric aria-[current=page]:bg-turmeric aria-[current=page]:text-ink aria-[current=page]:no-underline'

export function Layout() {
  const { cart } = useCart()
  const { pathname } = useLocation()
  const [firstPathname] = useState(pathname)
  const [hasChangedPage, setHasChangedPage] = useState(false)

  if (!hasChangedPage && pathname !== firstPathname) setHasChangedPage(true)

  return (
    <>
      <SkipLink targetId={MAIN_ID} />
      <header className="relative overflow-hidden border-b-8 border-turmeric bg-leaf">
        <LeafPattern />
        <div className="relative mx-auto max-w-6xl px-4 py-5 sm:flex sm:items-end sm:justify-between lg:py-8">
          <div>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center rounded-control font-display text-3xl font-bold text-turmeric hover:underline lg:text-4xl"
            >
              Prasadam pre-order
            </Link>
            <p className="text-lg text-surface">Order ahead, collect at the temple counter.</p>
          </div>
          <nav aria-label="Main" className="-mx-3 mt-2 flex flex-wrap gap-1 sm:mx-0 sm:mt-0 sm:justify-end">
            <NavLink to="/" end className={navLinkClass}>
              Temples & prasadam
            </NavLink>
            <NavLink to="/cart" className={navLinkClass}>
              Cart ({countItems(cart)})
            </NavLink>
            <NavLink to="/orders" className={navLinkClass}>
              Counter staff: orders
            </NavLink>
          </nav>
        </div>
      </header>
      <main id={MAIN_ID} tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 lg:py-10">
        <Outlet context={hasChangedPage} />
      </main>
    </>
  )
}
