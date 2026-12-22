import { Link, NavLink, Outlet } from 'react-router'
import { useCart } from '../hooks/useCart'
import { countItems } from '../utils/cart'
import { LeafPattern } from './LeafPattern'
import { SkipLink } from './SkipLink'

const MAIN_ID = 'main-content'

export function Layout() {
  const { cart } = useCart()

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
          <nav aria-label="Main" className="mt-2 flex flex-wrap sm:mt-0 gap-x-6">
            <Link
              to="/cart"
              className="inline-flex min-h-11 items-center rounded-control text-lg font-semibold text-surface underline decoration-turmeric decoration-2 underline-offset-4 hover:text-turmeric"
            >
              Cart ({countItems(cart)})
            </Link>
            <NavLink
              to="/orders"
              className="inline-flex min-h-11 items-center rounded-control border-2 border-turmeric bg-leaf-dark px-4 font-semibold text-surface hover:bg-turmeric hover:text-ink aria-[current=page]:bg-turmeric aria-[current=page]:text-ink"
            >
              Counter staff: orders
            </NavLink>
          </nav>
        </div>
      </header>
      <main id={MAIN_ID} tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 lg:py-10">
        <Outlet />
      </main>
    </>
  )
}
