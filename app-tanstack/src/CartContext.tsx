import { useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { createContext, useActionState, useContext, useOptimistic, type ReactNode } from 'react'
import { updateCart, type Product } from './shop'

type CartItem = Product & { quantity: number }
type CartState = {
  cart: CartItem[]
  setQuantity: (product: Product, quantity: number) => void
}

const CartContext = createContext<CartState | null>(null)

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart requires a CartProvider')
  return context
}

export function CartProvider({ cart, children }: { cart: CartItem[]; children: ReactNode }) {
  const save = useServerFn(updateCart)
  const router = useRouter()

  // Reapply absolute quantities when a loader refreshes mid-burst, without counting clicks twice.
  const [optimisticCart, showItem] = useOptimistic(cart, (items, next: CartItem) => {
    if (next.quantity === 0) return items.filter((item) => item.id !== next.id)
    if (!items.some((item) => item.id === next.id)) return [...items, next]
    return items.map((item) => (item.id === next.id ? next : item))
  })

  // useActionState runs saves in order, even across route changes.
  const [error, submit] = useActionState(async (_previous: string | null, item: CartItem) => {
    try {
      await save({ data: { productId: item.id, quantity: item.quantity } })
      // Unlike a React Router action, a successful POST doesn't re-run our loaders.
      await router.invalidate({ sync: true })
      return null
    } catch {
      return `Could not update ${item.name}. Please try again.`
    }
  }, null)

  function setQuantity(product: Product, quantity: number) {
    const item = { ...product, quantity }
    showItem(item)
    submit(item)
  }

  return (
    <CartContext value={{ cart: optimisticCart, setQuantity }}>
      {error && <p role="alert">{error}</p>}
      {children}
    </CartContext>
  )
}
