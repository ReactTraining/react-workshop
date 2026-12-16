import { useCart } from './CartContext'
import type { Product } from './shop'

export function CartButton({ product }: { product: Product }) {
  const { cart, setQuantity } = useCart()
  const quantity = cart.find((item) => item.id === product.id)?.quantity ?? 0

  return (
    <form className="cart-buttons" action={() => setQuantity(product, quantity + 1)}>
      <button>Add to cart{quantity > 0 && ` (${quantity})`}</button>
      {quantity > 0 && (
        <button className="remove" formAction={() => setQuantity(product, 0)}>
          Remove
        </button>
      )}
    </form>
  )
}
