import { Link, Outlet } from 'react-router'
import { useCart } from '../hooks/useCart'
import { countItems } from '../utils/cart'
import { LeafPattern } from './LeafPattern'

export function Layout() {
  const { cart } = useCart()

  return (
    <>
      <header className="relative overflow-hidden border-b-8 border-turmeric bg-leaf">
        <LeafPattern />
        <div className="relative mx-auto max-w-6xl px-4 py-5 lg:py-8">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded-control font-display text-3xl font-bold text-turmeric hover:underline lg:text-4xl"
          >
            Prasadam pre-order
          </Link>
          <p className="text-lg text-surface">Order ahead, collect at the temple counter.</p>
          <nav aria-label="Main" className="mt-2 flex flex-wrap gap-x-6">
            <Link
              to="/cart"
              className="inline-flex min-h-11 items-center rounded-control text-lg font-semibold text-surface underline decoration-turmeric decoration-2 underline-offset-4 hover:text-turmeric"
            >
              Cart ({countItems(cart)})
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 lg:py-10">
        <Outlet />
      </main>
    </>
  )
}
