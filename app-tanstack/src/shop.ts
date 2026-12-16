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
  .handler(({ data }) => products.find(product => product.id === data) ?? null)

// One copy per print. Each has its own cookie so independent writes don't overwrite each other.
export const getCart = createServerFn({ method: 'GET' }).handler(() =>
  products.filter(product => getCookie(`fieldwork-${product.id}`) === '1'),
)

export const updateCart = createServerFn({ method: 'POST' })
  .validator((input: { productId: string; add: boolean }) => {
    if (!products.some(product => product.id === input?.productId) || typeof input.add !== 'boolean') {
      throw new Error('Invalid cart update')
    }
    return input
  })
  .handler(({ data }) => {
    const key = `fieldwork-${data.productId}`
    if (data.add) {
      setCookie(key, '1', { httpOnly: true, sameSite: 'lax', path: '/' })
    } else {
      deleteCookie(key, { path: '/' })
    }
  })
