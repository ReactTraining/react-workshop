import { createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { CartProvider, useCart } from '../CartContext'
import { getCart } from '../shop'
import styles from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Fieldwork — Landscape prints' },
    ],
    links: [{ rel: 'stylesheet', href: styles }],
  }),
  loader: () => getCart(),
  shellComponent: Document,
  component: Layout,
  notFoundComponent: () => (
    <>
      <h1>Page not found</h1>
      <Link to="/">Browse prints</Link>
    </>
  ),
})

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function Layout() {
  const cart = Route.useLoaderData()

  return (
    <CartProvider cart={cart}>
      <header>
        <Link to="/" className="brand">
          <svg width="34" height="30" viewBox="0 0 34 30" fill="currentColor" aria-hidden="true">
            <circle cx="24" cy="7" r="6" fill="#de582d" />
            <path d="M0 27 13 5l7 12 4-6 10 16Z" />
          </svg>
          Fieldwork
        </Link>
        <nav>
          <Link to="/" activeOptions={{ exact: true }}>Prints</Link>
          <CartLink />
          <Link to="/login">Login</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </CartProvider>
  )
}

function CartLink() {
  const { cart } = useCart()
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  return <Link to="/cart" aria-live="polite">Cart ({count})</Link>
}
