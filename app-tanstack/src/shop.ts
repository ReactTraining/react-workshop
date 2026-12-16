import { createServerFn } from '@tanstack/react-start'
import { deleteCookie, getCookie, setCookie } from '@tanstack/react-start/server'

const products = [
  {
    id: 'high-desert',
    name: 'High Desert',
    price: 38,
    description: 'The last light of the day catches the sandstone walls of the canyon.',
  },
  {
    id: 'blue-hour',
    name: 'Blue Hour',
    price: 42,
    description: 'A full moon rises above the still water of an alpine lake.',
  },
  {
    id: 'low-tide',
    name: 'Low Tide',
    price: 36,
    description: 'Waves fold across the sand below a windblown headland.',
  },
]

export const getProducts = createServerFn({ method: 'GET' }).handler(() => products)

export const getProduct = createServerFn({ method: 'GET' })
  .validator((id: string) => {
    if (typeof id !== 'string') throw new Error('Invalid product ID')
    return id
  })
  .handler(({ data }) => products.find((product) => product.id === data) ?? null)

export type Product = (typeof products)[number]

// Each print has its own quantity cookie.
export const getCart = createServerFn({ method: 'GET' }).handler(() =>
  products.flatMap((product) => {
    const quantity = Number(getCookie(`fieldwork-${product.id}`))
    return Number.isSafeInteger(quantity) && quantity > 0 ? [{ ...product, quantity }] : []
  }),
)

export const updateCart = createServerFn({ method: 'POST' })
  .validator((input: { productId: string; quantity: number }) => {
    if (
      !products.some((product) => product.id === input?.productId) ||
      !Number.isSafeInteger(input.quantity) ||
      input.quantity < 0
    ) {
      throw new Error('Invalid cart update')
    }
    return input
  })
  .handler(({ data }) => {
    const key = `fieldwork-${data.productId}`
    if (data.quantity > 0) {
      setCookie(key, String(data.quantity), { httpOnly: true, sameSite: 'lax', path: '/' })
    } else {
      deleteCookie(key, { path: '/' })
    }
  })
