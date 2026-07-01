import { fallbackProducts } from './shopStore'

export type AdminProduct = {
  id: string
  name: string
  subtitle: string
  price: number
  previousPrice?: number
  stock: number
  image: string
  categoryId: string
  sizes: string[]
  colors: string[]
  hidden: boolean
}

export type AdminCategory = {
  id: string
  name: string
  image: string
  description?: string
  hidden: boolean
}

export type AdminCatalog = {
  products: AdminProduct[]
  categories: AdminCategory[]
  sizes: string[]
  colors: string[]
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'

export type AdminOrderItem = {
  productId: string
  name: string
  image: string
  price: number
  quantity: number
}

export type AdminOrder = {
  id: string
  customerName: string
  customerEmail: string
  customerPhone: string
  shippingAddress: string
  paymentMethod: string
  status: OrderStatus
  items: AdminOrderItem[]
  subtotal: number
  shippingFee: number
  discount: number
  total: number
  note: string
  createdAt: string
  updatedAt: string
}

export type ProductPayload = Omit<AdminProduct, 'id'>
export type CategoryPayload = Omit<AdminCategory, 'id'>

type ProductsEnvelope = {
  products?: unknown[]
  product?: unknown
}

type CategoriesEnvelope = {
  categories?: unknown[]
  category?: unknown
}

type OrdersEnvelope = {
  orders?: unknown[]
  order?: unknown
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || ''
const MOCK_PRODUCTS_KEY = 'fuzzy_admin_products'
const MOCK_CATEGORIES_KEY = 'fuzzy_admin_categories'
const MOCK_ATTRIBUTES_KEY = 'fuzzy_admin_attributes'
const MOCK_ORDERS_KEY = 'fuzzy_admin_orders'

const defaultCategories: AdminCategory[] = [
  { id: 'chairs', name: 'Chairs', image: '/assets/images/product/3.png', description: 'Seating furniture', hidden: false },
  { id: 'tables', name: 'Tables', image: '/assets/images/product/21.png', description: 'Dining and side tables', hidden: false },
  { id: 'sofas', name: 'Sofas', image: '/assets/images/product/11.png', description: 'Living room sofas', hidden: false },
  { id: 'lamps', name: 'Lamp', image: '/assets/images/product/24.png', description: 'Lighting decor', hidden: false },
]

const defaultSizes = ['S', 'M', 'L', 'XL']
const defaultColors = ['Black', 'Gray', 'Blue', 'Brown', 'Olive', 'White']
const orderStatuses: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
const colorHex: Record<string, string> = {
  black: '#222222',
  blue: '#3D79AA',
  brown: '#7A5230',
  cream: '#E7DDC8',
  gray: '#8E8E8E',
  grey: '#8E8E8E',
  olive: '#6F7B4B',
  white: '#FFFFFF',
}

function slugify(value: string) {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

  return slug || `item-${Date.now()}`
}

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
  window.dispatchEvent(new CustomEvent('fuzzy-admin-change'))
}

async function apiRequest<T>(path: string, token: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || data.error || 'Admin request failed')
  }

  return data as T
}

function defaultProducts(): AdminProduct[] {
  return fallbackProducts.map((product, index) => ({
    ...product,
    stock: [18, 7, 12, 4, 22, 9][index] || 10,
    categoryId: ['chairs', 'chairs', 'sofas', 'chairs', 'lamps', 'tables'][index] || 'chairs',
    sizes: index % 2 === 0 ? ['M', 'L'] : ['S', 'M'],
    colors: product.color ? [product.color] : ['Gray'],
    hidden: false,
  }))
}

function defaultOrders(): AdminOrder[] {
  return [
    {
      id: 'ORD-1001',
      customerName: 'Nguyen An',
      customerEmail: 'an.nguyen@example.com',
      customerPhone: '+84 901 234 567',
      shippingAddress: '790 Hyde Park Rd, Ontario',
      paymentMethod: 'Cash on delivery',
      status: 'processing',
      items: [
        { productId: 'buddy-chair', name: 'Buddy Chair', image: '/assets/images/product/1.png', price: 14, quantity: 2 },
        { productId: 'wingback-chair', name: 'Wingback Chair', image: '/assets/images/product/3.png', price: 25, quantity: 1 },
      ],
      subtotal: 53,
      shippingFee: 20,
      discount: 0,
      total: 73,
      note: 'Call before delivery',
      createdAt: '2026-06-29T09:30:00.000Z',
      updatedAt: '2026-06-29T09:30:00.000Z',
    },
    {
      id: 'ORD-1002',
      customerName: 'Linh Tran',
      customerEmail: 'linh.tran@example.com',
      customerPhone: '+84 902 345 678',
      shippingAddress: '221 Queen St, Toronto',
      paymentMethod: 'Visa',
      status: 'shipped',
      items: [{ productId: 'mid-century-sofa', name: 'Mid Century Sofa', image: '/assets/images/product/4.png', price: 999, quantity: 1 }],
      subtotal: 999,
      shippingFee: 20,
      discount: 0,
      total: 1019,
      note: '',
      createdAt: '2026-06-28T14:10:00.000Z',
      updatedAt: '2026-06-29T07:45:00.000Z',
    },
  ]
}

function getMockCatalog(): AdminCatalog {
  const attributes = readJson<{ sizes: string[]; colors: string[] }>(MOCK_ATTRIBUTES_KEY, {
    sizes: defaultSizes,
    colors: defaultColors,
  })

  return {
    products: readJson<AdminProduct[]>(MOCK_PRODUCTS_KEY, defaultProducts()),
    categories: readJson<AdminCategory[]>(MOCK_CATEGORIES_KEY, defaultCategories),
    sizes: attributes.sizes,
    colors: attributes.colors,
  }
}

function saveAttributes(sizes: string[], colors: string[]) {
  writeJson(MOCK_ATTRIBUTES_KEY, { sizes, colors })
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

function firstImage(product: Record<string, unknown>) {
  const images = Array.isArray(product.images) ? product.images : []
  const image = asRecord(images[0])
  return String(product.image || image.url || '/assets/images/product/1.png')
}

function normalizeColors(colors: unknown) {
  if (!Array.isArray(colors)) return []

  return colors
    .map((color) => {
      if (typeof color === 'string') return color
      return String(asRecord(color).name || '').trim()
    })
    .filter(Boolean)
}

function normalizeProduct(productInput: unknown): AdminProduct {
  const product = asRecord(productInput)
  const name = String(product.name || 'Untitled product')

  return {
    id: String(product.id || slugify(name)),
    name,
    subtitle: String(product.subtitle || product.description || 'Furniture item'),
    price: Number(product.price || 0),
    previousPrice:
      product.previousPrice === null || product.previousPrice === undefined ? undefined : Number(product.previousPrice),
    stock: Number(product.stock || 0),
    image: firstImage(product),
    categoryId: String(product.categoryId || 'chairs'),
    sizes: Array.isArray(product.sizes) ? product.sizes.map((size) => String(size)).filter(Boolean) : [],
    colors: normalizeColors(product.colors),
    hidden: Boolean(product.hidden ?? product.isActive === false),
  }
}

function normalizeCategory(categoryInput: unknown): AdminCategory {
  const category = asRecord(categoryInput)
  const name = String(category.name || 'Category')

  return {
    id: String(category.id || category.slug || slugify(name)),
    name,
    image: String(category.image || '/assets/images/product/3.png'),
    description: String(category.description || ''),
    hidden: Boolean(category.hidden ?? category.isActive === false),
  }
}

function normalizeOrder(orderInput: unknown): AdminOrder {
  const order = asRecord(orderInput)
  const status = String(order.status || 'pending') as OrderStatus

  return {
    id: String(order.id || `ORD-${Date.now()}`),
    customerName: String(order.customerName || 'Guest customer'),
    customerEmail: String(order.customerEmail || ''),
    customerPhone: String(order.customerPhone || ''),
    shippingAddress: String(order.shippingAddress || ''),
    paymentMethod: String(order.paymentMethod || 'Cash on delivery'),
    status: orderStatuses.includes(status) ? status : 'pending',
    items: Array.isArray(order.items)
      ? order.items.map((itemInput) => {
          const item = asRecord(itemInput)
          return {
            productId: String(item.productId || ''),
            name: String(item.name || 'Product'),
            image: String(item.image || '/assets/images/product/1.png'),
            price: Number(item.price || 0),
            quantity: Number(item.quantity || 1),
          }
        })
      : [],
    subtotal: Number(order.subtotal || 0),
    shippingFee: Number(order.shippingFee || 0),
    discount: Number(order.discount || 0),
    total: Number(order.total || 0),
    note: String(order.note || ''),
    createdAt: String(order.createdAt || new Date().toISOString()),
    updatedAt: String(order.updatedAt || new Date().toISOString()),
  }
}

function deriveAttributes(products: AdminProduct[]) {
  return {
    sizes: Array.from(new Set(products.flatMap((product) => product.sizes))).filter(Boolean),
    colors: Array.from(new Set(products.flatMap((product) => product.colors))).filter(Boolean),
  }
}

function productToApiPayload(payload: ProductPayload) {
  return {
    name: payload.name,
    subtitle: payload.subtitle,
    description: payload.subtitle,
    price: payload.price,
    previousPrice: payload.previousPrice ?? null,
    stock: payload.stock,
    categoryId: payload.categoryId,
    images: [
      {
        url: payload.image,
        alt: payload.name,
        width: 720,
        height: 720,
      },
    ],
    sizes: payload.sizes,
    colors: payload.colors.map((name) => ({
      name,
      hex: colorHex[name.toLowerCase()] || '#8E8E8E',
    })),
    isActive: !payload.hidden,
  }
}

function categoryToApiPayload(payload: CategoryPayload) {
  return {
    name: payload.name,
    description: payload.description,
    isActive: !payload.hidden,
  }
}

export const adminApi = {
  async getCatalog(token: string): Promise<AdminCatalog> {
    if (!API_BASE_URL) return getMockCatalog()

    const [productsPayload, categoriesPayload] = await Promise.all([
      apiRequest<ProductsEnvelope>('/api/admin/products', token),
      apiRequest<CategoriesEnvelope>('/api/admin/categories', token),
    ])
    const products = (productsPayload.products || []).map(normalizeProduct)
    const attributes = deriveAttributes(products)

    return {
      products,
      categories: (categoriesPayload.categories || []).map(normalizeCategory),
      sizes: attributes.sizes,
      colors: attributes.colors,
    }
  },

  async getStorefrontCatalog(): Promise<AdminCatalog> {
    if (!API_BASE_URL) return getMockCatalog()

    const [productsPayload, categoriesPayload] = await Promise.all([
      fetch(`${API_BASE_URL}/api/products`).then((response) => response.json() as Promise<ProductsEnvelope>),
      fetch(`${API_BASE_URL}/api/categories`).then((response) => response.json() as Promise<CategoriesEnvelope>),
    ])
    const products = (productsPayload.products || []).map(normalizeProduct)
    const attributes = deriveAttributes(products)

    return {
      products,
      categories: (categoriesPayload.categories || []).map(normalizeCategory),
      sizes: attributes.sizes,
      colors: attributes.colors,
    }
  },

  async createProduct(token: string, payload: ProductPayload) {
    if (!API_BASE_URL) {
      const products = getMockCatalog().products
      const product = { ...payload, id: slugify(payload.name) }
      writeJson(MOCK_PRODUCTS_KEY, [...products.filter((item) => item.id !== product.id), product])
      return product
    }

    const response = await apiRequest<ProductsEnvelope>('/api/admin/products', token, {
      method: 'POST',
      body: JSON.stringify(productToApiPayload(payload)),
    })
    return normalizeProduct(response.product)
  },

  async updateProduct(token: string, id: string, payload: ProductPayload) {
    if (!API_BASE_URL) {
      const product = { ...payload, id }
      writeJson(
        MOCK_PRODUCTS_KEY,
        getMockCatalog().products.map((item) => (item.id === id ? product : item)),
      )
      return product
    }

    const response = await apiRequest<ProductsEnvelope>(`/api/admin/products/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(productToApiPayload(payload)),
    })
    return normalizeProduct(response.product)
  },

  async deleteProduct(token: string, id: string) {
    if (!API_BASE_URL) {
      writeJson(
        MOCK_PRODUCTS_KEY,
        getMockCatalog().products.map((item) => (item.id === id ? { ...item, hidden: true } : item)),
      )
      return
    }

    await apiRequest<void>(`/api/admin/products/${id}`, token, { method: 'DELETE' })
  },

  async createCategory(token: string, payload: CategoryPayload) {
    if (!API_BASE_URL) {
      const category = { ...payload, id: slugify(payload.name) }
      writeJson(MOCK_CATEGORIES_KEY, [...getMockCatalog().categories.filter((item) => item.id !== category.id), category])
      return category
    }

    const response = await apiRequest<CategoriesEnvelope>('/api/admin/categories', token, {
      method: 'POST',
      body: JSON.stringify(categoryToApiPayload(payload)),
    })
    return normalizeCategory(response.category)
  },

  async updateCategory(token: string, id: string, payload: CategoryPayload) {
    if (!API_BASE_URL) {
      const category = { ...payload, id }
      writeJson(
        MOCK_CATEGORIES_KEY,
        getMockCatalog().categories.map((item) => (item.id === id ? category : item)),
      )
      return category
    }

    const response = await apiRequest<CategoriesEnvelope>(`/api/admin/categories/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(categoryToApiPayload(payload)),
    })
    return normalizeCategory(response.category)
  },

  async deleteCategory(token: string, id: string) {
    if (!API_BASE_URL) {
      writeJson(
        MOCK_CATEGORIES_KEY,
        getMockCatalog().categories.map((item) => (item.id === id ? { ...item, hidden: true } : item)),
      )
      return
    }

    await apiRequest<void>(`/api/admin/categories/${id}`, token, { method: 'DELETE' })
  },

  async updateAttributes(token: string, sizes: string[], colors: string[]) {
    if (!API_BASE_URL) {
      saveAttributes(sizes, colors)
      return { sizes, colors }
    }

    return apiRequest<{ sizes: string[]; colors: string[] }>('/api/admin/product-attributes', token, {
      method: 'PUT',
      body: JSON.stringify({ sizes, colors }),
    })
  },

  async getOrders(token: string): Promise<AdminOrder[]> {
    if (!API_BASE_URL) return readJson<AdminOrder[]>(MOCK_ORDERS_KEY, defaultOrders()).map(normalizeOrder)

    const response = await apiRequest<OrdersEnvelope>('/api/admin/orders', token)
    return (response.orders || []).map(normalizeOrder)
  },

  async updateOrder(token: string, id: string, payload: Pick<AdminOrder, 'status' | 'note'>) {
    if (!API_BASE_URL) {
      const updatedOrders = readJson<AdminOrder[]>(MOCK_ORDERS_KEY, defaultOrders()).map((order) =>
        order.id === id ? { ...order, ...payload, updatedAt: new Date().toISOString() } : order,
      )
      writeJson(MOCK_ORDERS_KEY, updatedOrders)
      return updatedOrders.find((order) => order.id === id)
    }

    const response = await apiRequest<OrdersEnvelope>(`/api/admin/orders/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
    return normalizeOrder(response.order)
  },
}
