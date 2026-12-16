import { createFileRoute, Link } from '@tanstack/react-router'
import { CartButton } from '../CartButton'
import { getProducts } from '../shop'

export const Route = createFileRoute('/')({
  loader: () => getProducts(),
  component: Catalog,
})

function Catalog() {
  const products = Route.useLoaderData()

  return (
    <>
      <h1>Landscape prints</h1>
      <p>Three studies in color and light. Printed on 12 × 16 inch cotton paper.</p>
      <div className="catalog">
        {products.map(product => (
          <article key={product.id}>
            <Link to="/products/$productId" params={{ productId: product.id }}>
              <img src={`/${product.id}.svg`} alt="" />
              <div className="caption">
                <h2>{product.name}</h2>
                <span>${product.price}</span>
              </div>
            </Link>
            <CartButton productId={product.id} />
          </article>
        ))}
      </div>
    </>
  )
}
