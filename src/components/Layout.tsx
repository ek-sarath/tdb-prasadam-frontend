import { Link, NavLink, Outlet } from 'react-router'
import { LeafPattern } from './LeafPattern'

export function Layout() {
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
          <nav aria-label="Main" className="mt-3 flex flex-wrap gap-2">
            <NavLink
              to="/orders"
              className="inline-flex min-h-11 items-center rounded-control border-2 border-turmeric bg-leaf-dark px-4 font-semibold text-surface hover:bg-turmeric hover:text-ink aria-[current=page]:bg-turmeric aria-[current=page]:text-ink"
            >
              Counter staff: orders
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 lg:py-10">
        <Outlet />
      </main>
    </>
  )
}
