import { useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useActionState } from 'react'
import { Route as RootRoute } from './routes/__root'
import { updateCart } from './shop'

export function CartButton({ productId }: { productId: string }) {
  const cart = RootRoute.useLoaderData()
  const inCart = cart.some(product => product.id === productId)
  const save = useServerFn(updateCart)
  const router = useRouter()

  const [error, submit, pending] = useActionState(async () => {
    try {
      await save({ data: { productId, add: !inCart } })
      // Unlike a React Router action, a successful POST doesn't re-run our loaders.
      await router.invalidate({ sync: true })
      return null
    } catch {
      return 'Could not update the cart. Please try again.'
    }
  }, null)

  return (
    <form action={submit}>
      <button disabled={pending} className={inCart ? 'remove' : undefined}>
        {pending ? 'Saving…' : inCart ? 'Remove from cart' : 'Add to cart'}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
