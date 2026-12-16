import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { CartButton } from '../CartButton'
import { getProduct } from '../shop'

export const Route = createFileRoute('/products/$productId')({
  loader: async ({ params }) => {
    const product = await getProduct({ data: params.productId })
    if (!product) throw notFound()
    return product
  },
  component: Product,
})

function Product() {
  const product = Route.useLoaderData()

  return (
    <div className="detail">
      <img src={`/${product.id}.svg`} alt={product.description} />
      <div>
        <Link to="/">← All prints</Link>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <p>12 × 16 inches · Archival pigment on cotton paper · Unframed</p>
        <h2>${product.price}</h2>
        <CartButton key={product.id} productId={product.id} />
      </div>
    </div>
  )
}
