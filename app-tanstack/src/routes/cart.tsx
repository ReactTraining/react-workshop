import { createFileRoute, Link } from '@tanstack/react-router'
import { CartButton } from '../CartButton'
import { Route as RootRoute } from './__root'

export const Route = createFileRoute('/cart')({
  component: Cart,
})

function Cart() {
  // The header already needs this data, so read the same loader instead of fetching twice.
  const cart = RootRoute.useLoaderData()
  const total = cart.reduce((sum, product) => sum + product.price, 0)

  return (
    <>
      <h1>Your cart</h1>
      {cart.length === 0 && <p>Your cart is empty.</p>}
      {cart.map(product => (
        <article key={product.id} className="item">
          <Link to="/products/$productId" params={{ productId: product.id }}>
            <img src={`/${product.id}.svg`} alt="" />
            <h2>{product.name}</h2>
          </Link>
          <span>${product.price}</span>
          <CartButton productId={product.id} />
        </article>
      ))}
      {cart.length > 0 && <h2>Subtotal: ${total}</h2>}
      <Link to="/">← All prints</Link>
    </>
  )
}
