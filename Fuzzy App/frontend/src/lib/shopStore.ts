export type ShopProduct = {
  id: string
  name: string
  subtitle: string
  price: number
  previousPrice?: number
  image: string
  color?: string
}

export type CartItem = ShopProduct & {
  quantity: number
  selected: boolean
}

const CART_KEY = 'fuzzy_cart'
const WISHLIST_KEY = 'fuzzy_wishlist'

export const fallbackProducts: ShopProduct[] = [
  {
    id: 'buddy-chair',
    name: 'Buddy Chair',
    subtitle: 'Modern saddle arms',
    price: 14,
    previousPrice: 20,
    image: '/assets/images/product/1.png',
    color: 'Gray',
  },
  {
    id: 'wingback-chair',
    name: 'Wingback Chair',
    subtitle: 'Modern arms chairs',
    price: 25,
    previousPrice: 35,
    image: '/assets/images/product/3.png',
    color: 'Blue',
  },
  {
    id: 'mid-century-sofa',
    name: 'Mid Century Sofa',
    subtitle: 'Modern arms Sofa',
    price: 999,
    image: '/assets/images/product/4.png',
    color: 'Olive',
  },
  {
    id: 'lounge-chair',
    name: 'Lounge Chair',
    subtitle: 'Modern arms chair',
    price: 130,
    previousPrice: 160,
    image: '/assets/images/product/11.png',
    color: 'Blue',
  },
  {
    id: 'hanging-light',
    name: 'Hanging Light',
    subtitle: 'Metal hanging light',
    price: 30,
    previousPrice: 60,
    image: '/assets/images/product/13.png',
    color: 'Black',
  },
  {
    id: 'side-table',
    name: 'Side Table',
    subtitle: 'Solid wood console table',
    price: 50,
    previousPrice: 80,
    image: '/assets/images/product/7.png',
    color: 'Brown',
  },
]

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
  window.dispatchEvent(new CustomEvent('fuzzy-store-change', { detail: { key } }))
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function moneyToNumber(value: string | null | undefined) {
  const match = String(value || '').match(/\d+(?:\.\d+)?/)
  const number = Number(match?.[0] || 0)
  return Number.isFinite(number) ? number : 0
}

function priceTextWithoutPreviousPrice(element: Element | null) {
  if (!element) {
    return ''
  }

  const clone = element.cloneNode(true) as Element
  clone.querySelectorAll('del').forEach((item) => item.remove())
  return clone.textContent || ''
}

export function getCart(): CartItem[] {
  return readJson<CartItem[]>(CART_KEY, [])
}

export function saveCart(items: CartItem[]) {
  writeJson(CART_KEY, items)
}

export function getWishlist(): ShopProduct[] {
  return readJson<ShopProduct[]>(WISHLIST_KEY, [])
}

export function saveWishlist(items: ShopProduct[]) {
  writeJson(WISHLIST_KEY, items)
}

export function findFallbackProduct(nameOrId: string) {
  const id = slugify(nameOrId)
  return fallbackProducts.find((product) => product.id === id || slugify(product.name) === id)
}

export function normalizeProduct(product: Partial<ShopProduct>): ShopProduct {
  const fallback = findFallbackProduct(product.id || product.name || '') || fallbackProducts[0]
  const name = product.name || fallback.name

  return {
    id: product.id || slugify(name),
    name,
    subtitle: product.subtitle || fallback.subtitle || 'Furniture item',
    price: Number(product.price || fallback.price || 0),
    previousPrice: product.previousPrice || fallback.previousPrice,
    image: product.image || fallback.image,
    color: product.color || fallback.color || 'Default',
  }
}

export function addToCart(product: Partial<ShopProduct>, quantity = 1) {
  const normalized = normalizeProduct(product)
  const items = getCart()
  const index = items.findIndex((item) => item.id === normalized.id)

  if (index >= 0) {
    items[index] = {
      ...items[index],
      quantity: Math.min(10, items[index].quantity + quantity),
      selected: true,
    }
  } else {
    items.push({ ...normalized, quantity: Math.min(10, quantity), selected: true })
  }

  saveCart(items)
}

export function toggleWishlist(product: Partial<ShopProduct>) {
  const normalized = normalizeProduct(product)
  const items = getWishlist()
  const exists = items.some((item) => item.id === normalized.id)
  const nextItems = exists ? items.filter((item) => item.id !== normalized.id) : [...items, normalized]

  saveWishlist(nextItems)
  return !exists
}

export function removeFromWishlist(productId: string) {
  saveWishlist(getWishlist().filter((item) => item.id !== productId))
}

export function inferProductFromElement(element: Element): ShopProduct {
  const card = element.closest('.product-box, .horizontal-product-box, .product-details') || document.body
  const productId = card.getAttribute('data-product-id') || undefined
  const productName = card.getAttribute('data-product-name') || undefined
  const productSubtitle = card.getAttribute('data-product-subtitle') || undefined
  const productPrice = card.getAttribute('data-product-price') || undefined
  const productPreviousPrice = card.getAttribute('data-product-previous-price') || undefined
  const productImage = card.getAttribute('data-product-image') || undefined
  const productColor = card.getAttribute('data-product-color') || undefined
  const image = card.querySelector<HTMLImageElement>('img.img, img.product-img, img.img-fluid')
  const name =
    productName ||
    card.querySelector('h2.theme-color')?.textContent ||
    card.querySelector('h4')?.textContent ||
    card.querySelector('h2')?.textContent ||
    'Buddy Chair'
  const subtitle = productSubtitle || card.querySelector('h5')?.textContent || card.querySelector('p')?.textContent || 'Furniture item'
  const priceElement =
    card.querySelector('.product-price h3') ||
    card.querySelector('.price h4') ||
    card.querySelector('h3.fw-semibold')
  const priceText = productPrice || priceTextWithoutPreviousPrice(priceElement)
  const previousText = productPreviousPrice || card.querySelector('del')?.textContent || ''

  return normalizeProduct({
    id: productId,
    name: name.trim(),
    subtitle: subtitle.trim(),
    price: moneyToNumber(priceText),
    previousPrice: moneyToNumber(previousText) || undefined,
    image: productImage || image?.getAttribute('src') || undefined,
    color: productColor,
  })
}

export function cartTotal(items: CartItem[]) {
  return items
    .filter((item) => item.selected)
    .reduce((total, item) => total + item.price * item.quantity, 0)
}
