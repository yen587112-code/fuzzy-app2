import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent, SVGProps } from 'react'
import { adminApi } from '../lib/adminApi'
import type {
  AdminCatalog,
  AdminCategory,
  AdminOrder,
  AdminProduct,
  CategoryPayload,
  OrderStatus,
  ProductPayload,
} from '../lib/adminApi'
import { useAuthStore } from '../lib/authStore'

type ProductForm = {
  name: string
  subtitle: string
  price: string
  previousPrice: string
  stock: string
  image: string
  categoryId: string
  sizes: string
  colors: string
  hidden: boolean
}

type CategoryForm = {
  name: string
  image: string
  description: string
  hidden: boolean
}

type AdminIconName = 'eye' | 'edit' | 'trash' | 'refresh' | 'close'
type OrderFilter = 'all' | OrderStatus

const emptyCatalog: AdminCatalog = {
  products: [],
  categories: [],
  sizes: [],
  colors: [],
}

const emptyProductForm: ProductForm = {
  name: '',
  subtitle: '',
  price: '',
  previousPrice: '',
  stock: '',
  image: '/assets/images/product/1.png',
  categoryId: '',
  sizes: '',
  colors: '',
  hidden: false,
}

const emptyCategoryForm: CategoryForm = {
  name: '',
  image: '/assets/images/product/3.png',
  description: '',
  hidden: false,
}

const orderStatuses: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
const orderStatusLabels: Record<OrderStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

function splitTags(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function productToForm(product: AdminProduct): ProductForm {
  return {
    name: product.name,
    subtitle: product.subtitle,
    price: String(product.price),
    previousPrice: product.previousPrice ? String(product.previousPrice) : '',
    stock: String(product.stock),
    image: product.image,
    categoryId: product.categoryId,
    sizes: product.sizes.join(', '),
    colors: product.colors.join(', '),
    hidden: product.hidden,
  }
}

function categoryToForm(category: AdminCategory): CategoryForm {
  return {
    name: category.name,
    image: category.image,
    description: category.description || '',
    hidden: category.hidden,
  }
}

function formatMoney(value: number) {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function AdminIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: AdminIconName }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      {name === 'eye' ? (
        <>
          <path
            d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : null}
      {name === 'edit' ? (
        <>
          <path
            d="M13.8 5.2 18.8 10M4 20l4.2-.8L19.1 8.3a2.1 2.1 0 0 0 0-3l-.4-.4a2.1 2.1 0 0 0-3 0L4.8 15.8 4 20Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : null}
      {name === 'trash' ? (
        <>
          <path d="M4 7h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M10 11v5M14 11v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M6.5 7 7.4 19a2 2 0 0 0 2 1.8h5.2a2 2 0 0 0 2-1.8L17.5 7M9 7l.7-2h4.6l.7 2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : null}
      {name === 'refresh' ? (
        <>
          <path
            d="M20 6v5h-5M4 18v-5h5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18.2 10A6.8 6.8 0 0 0 6 7.7L4 10M5.8 14A6.8 6.8 0 0 0 18 16.3l2-2.3"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : null}
      {name === 'close' ? (
        <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      ) : null}
    </svg>
  )
}

export default function AdminDashboardPage() {
  const { token, user, isAuthenticated } = useAuthStore()
  const isAdmin = user?.role === 'admin'
  const [catalog, setCatalog] = useState<AdminCatalog>(emptyCatalog)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(null)
  const [productForm, setProductForm] = useState<ProductForm>(emptyProductForm)
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null)
  const [categoryForm, setCategoryForm] = useState<CategoryForm>(emptyCategoryForm)
  const [sizesText, setSizesText] = useState('')
  const [colorsText, setColorsText] = useState('')
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null)
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderFilter>('all')
  const [orderNote, setOrderNote] = useState('')
  const [orderStatus, setOrderStatus] = useState<OrderStatus>('pending')

  const visibleProducts = useMemo(() => catalog.products.filter((product) => !product.hidden), [catalog.products])
  const lowStockCount = useMemo(() => catalog.products.filter((product) => !product.hidden && product.stock <= 5).length, [
    catalog.products,
  ])
  const filteredOrders = useMemo(
    () => orders.filter((order) => orderStatusFilter === 'all' || order.status === orderStatusFilter),
    [orderStatusFilter, orders],
  )
  const openOrdersCount = useMemo(
    () => orders.filter((order) => !['delivered', 'cancelled'].includes(order.status)).length,
    [orders],
  )

  const loadCatalog = useCallback(async () => {
    if (!token || !isAdmin) return

    setLoading(true)
    setError('')
    try {
      const [nextCatalog, nextOrders] = await Promise.all([adminApi.getCatalog(token), adminApi.getOrders(token)])
      setCatalog(nextCatalog)
      setOrders(nextOrders)
      setSizesText(nextCatalog.sizes.join(', '))
      setColorsText(nextCatalog.colors.join(', '))
      setProductForm((current) => ({
        ...current,
        categoryId: current.categoryId || nextCatalog.categories[0]?.id || '',
        sizes: current.sizes || nextCatalog.sizes.slice(0, 2).join(', '),
        colors: current.colors || nextCatalog.colors.slice(0, 1).join(', '),
      }))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Cannot load admin dashboard')
    } finally {
      setLoading(false)
    }
  }, [isAdmin, token])

  useEffect(() => {
    void loadCatalog()
  }, [loadCatalog])

  useEffect(() => {
    const timer = window.setTimeout(() => window.init_iconsax?.(), 80)
    return () => window.clearTimeout(timer)
  }, [catalog, selectedProduct, selectedOrder, editingProductId, editingCategoryId])

  const productPayload = (): ProductPayload => ({
    name: productForm.name.trim(),
    subtitle: productForm.subtitle.trim(),
    price: Number(productForm.price || 0),
    previousPrice: productForm.previousPrice ? Number(productForm.previousPrice) : undefined,
    stock: Number(productForm.stock || 0),
    image: productForm.image.trim(),
    categoryId: productForm.categoryId,
    sizes: splitTags(productForm.sizes),
    colors: splitTags(productForm.colors),
    hidden: productForm.hidden,
  })

  const categoryPayload = (): CategoryPayload => ({
    name: categoryForm.name.trim(),
    image: categoryForm.image.trim(),
    description: categoryForm.description.trim(),
    hidden: categoryForm.hidden,
  })

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!token) return

    setLoading(true)
    setError('')
    try {
      if (editingProductId) {
        await adminApi.updateProduct(token, editingProductId, productPayload())
        setMessage('Product updated')
      } else {
        await adminApi.createProduct(token, productPayload())
        setMessage('Product added')
      }
      setEditingProductId(null)
      setProductForm({ ...emptyProductForm, categoryId: catalog.categories[0]?.id || '' })
      await loadCatalog()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Cannot save product')
    } finally {
      setLoading(false)
    }
  }

  const editProduct = (product: AdminProduct) => {
    setEditingProductId(product.id)
    setProductForm(productToForm(product))
    setSelectedProduct(product)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hideProduct = async (product: AdminProduct) => {
    if (!token) return

    setLoading(true)
    setError('')
    try {
      await adminApi.deleteProduct(token, product.id)
      setMessage('Product hidden')
      if (selectedProduct?.id === product.id) setSelectedProduct(null)
      await loadCatalog()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Cannot hide product')
    } finally {
      setLoading(false)
    }
  }

  const saveCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!token) return

    setLoading(true)
    setError('')
    try {
      if (editingCategoryId) {
        await adminApi.updateCategory(token, editingCategoryId, categoryPayload())
        setMessage('Category updated')
      } else {
        await adminApi.createCategory(token, categoryPayload())
        setMessage('Category added')
      }
      setEditingCategoryId(null)
      setCategoryForm(emptyCategoryForm)
      await loadCatalog()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Cannot save category')
    } finally {
      setLoading(false)
    }
  }

  const editCategory = (category: AdminCategory) => {
    setEditingCategoryId(category.id)
    setCategoryForm(categoryToForm(category))
  }

  const hideCategory = async (category: AdminCategory) => {
    if (!token) return

    setLoading(true)
    setError('')
    try {
      await adminApi.deleteCategory(token, category.id)
      setMessage('Category hidden')
      await loadCatalog()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Cannot hide category')
    } finally {
      setLoading(false)
    }
  }

  const saveAttributes = async () => {
    if (!token) return

    setLoading(true)
    setError('')
    try {
      await adminApi.updateAttributes(token, splitTags(sizesText), splitTags(colorsText))
      setMessage('Product attributes updated')
      await loadCatalog()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Cannot update attributes')
    } finally {
      setLoading(false)
    }
  }

  const viewOrder = (order: AdminOrder) => {
    setSelectedOrder(order)
    setOrderStatus(order.status)
    setOrderNote(order.note)
  }

  const saveOrder = async () => {
    if (!token || !selectedOrder) return

    setLoading(true)
    setError('')
    try {
      const updatedOrder = await adminApi.updateOrder(token, selectedOrder.id, {
        status: orderStatus,
        note: orderNote,
      })
      setMessage('Order updated')
      if (updatedOrder) {
        setSelectedOrder(updatedOrder)
        setOrders((currentOrders) => currentOrders.map((order) => (order.id === updatedOrder.id ? updatedOrder : order)))
      } else {
        await loadCatalog()
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Cannot update order')
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <main className="admin-page">
        <div className="custom-container admin-empty-state">
          <i className="iconsax admin-empty-icon" data-icon="lock-1"></i>
          <h2>Admin access</h2>
          <p>Please sign in with an admin account.</p>
          <a href="login.html" className="btn theme-btn w-100 mt-3">
            Sign In
          </a>
        </div>
      </main>
    )
  }

  if (!isAdmin) {
    return (
      <main className="admin-page">
        <div className="custom-container admin-empty-state">
          <i className="iconsax admin-empty-icon" data-icon="shield-slash"></i>
          <h2>Access denied</h2>
          <p>Your account does not have admin permission.</p>
          <a href="landing.html" className="btn theme-btn w-100 mt-3">
            Back to shop
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <header className="admin-header section-t-space">
        <div className="custom-container">
          <div className="header-panel">
            <a href="landing.html" aria-label="Back to shop">
              <i className="iconsax back-btn" data-icon="arrow-left"></i>
            </a>
            <h3>Admin Dashboard</h3>
            <span className="admin-badge">Root</span>
          </div>
        </div>
      </header>

      <section>
        <div className="custom-container">
          {error ? <p className="admin-alert error">{error}</p> : null}
          {message ? <p className="admin-alert success">{message}</p> : null}

          <div className="admin-stats">
            <div>
              <span>Products</span>
              <strong>{visibleProducts.length}</strong>
            </div>
            <div>
              <span>Low stock</span>
              <strong>{lowStockCount}</strong>
            </div>
            <div>
              <span>Categories</span>
              <strong>{catalog.categories.filter((category) => !category.hidden).length}</strong>
            </div>
            <div>
              <span>Open orders</span>
              <strong>{openOrdersCount}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="section-t-space">
        <div className="custom-container">
          <div className="admin-section-title">
            <h2>Orders</h2>
            <button type="button" className="admin-icon-button" onClick={loadCatalog} disabled={loading} aria-label="Refresh">
              <AdminIcon name="refresh" />
            </button>
          </div>

          <div className="admin-filter-row">
            {(['all', ...orderStatuses] as OrderFilter[]).map((status) => (
              <button
                type="button"
                className={orderStatusFilter === status ? 'active' : ''}
                key={status}
                onClick={() => setOrderStatusFilter(status)}
              >
                {status === 'all' ? 'All' : orderStatusLabels[status]}
              </button>
            ))}
          </div>

          <div className="admin-order-list">
            {filteredOrders.map((order) => (
              <article className="admin-order" key={order.id}>
                <div>
                  <div className="admin-order-head">
                    <h3>{order.id}</h3>
                    <span className={`admin-status ${order.status}`}>{orderStatusLabels[order.status]}</span>
                  </div>
                  <p>{order.customerName}</p>
                  <div className="admin-product-meta">
                    <span>{formatDate(order.createdAt)}</span>
                    <span>{order.items.length} items</span>
                    <span>{formatMoney(order.total)}</span>
                  </div>
                </div>
                <div className="admin-actions single">
                  <button type="button" className="admin-icon-button" onClick={() => viewOrder(order)} aria-label="View order">
                    <AdminIcon name="eye" />
                  </button>
                </div>
              </article>
            ))}
            {filteredOrders.length === 0 ? <p className="admin-muted">No orders found.</p> : null}
          </div>

          {selectedOrder ? (
            <div className="admin-detail admin-order-detail">
              <div className="admin-section-title">
                <h2>Order Detail</h2>
                <button type="button" className="admin-icon-button" onClick={() => setSelectedOrder(null)} aria-label="Close">
                  <AdminIcon name="close" />
                </button>
              </div>

              <div className="admin-order-summary">
                <div>
                  <span>Order ID</span>
                  <strong>{selectedOrder.id}</strong>
                </div>
                <div>
                  <span>Total</span>
                  <strong>{formatMoney(selectedOrder.total)}</strong>
                </div>
              </div>

              <div className="admin-form admin-order-form">
                <label>
                  Status
                  <select value={orderStatus} onChange={(event) => setOrderStatus(event.target.value as OrderStatus)}>
                    {orderStatuses.map((status) => (
                      <option key={status} value={status}>
                        {orderStatusLabels[status]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Admin note
                  <input value={orderNote} onChange={(event) => setOrderNote(event.target.value)} placeholder="Delivery note" />
                </label>
                <button type="button" className="btn theme-btn w-100 mt-1" onClick={saveOrder} disabled={loading}>
                  Save Order
                </button>
              </div>

              <div className="admin-order-customer">
                <p>{selectedOrder.customerName}</p>
                <span>{selectedOrder.customerEmail}</span>
                <span>{selectedOrder.customerPhone}</span>
                <span>{selectedOrder.shippingAddress}</span>
                <span>{selectedOrder.paymentMethod}</span>
              </div>

              <div className="admin-order-items">
                {selectedOrder.items.map((item) => (
                  <div className="admin-order-item" key={`${selectedOrder.id}-${item.productId}`}>
                    <img src={item.image} alt={item.name} />
                    <div>
                      <h3>{item.name}</h3>
                      <p>
                        {item.quantity} x {formatMoney(item.price)}
                      </p>
                    </div>
                    <strong>{formatMoney(item.price * item.quantity)}</strong>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section-t-space">
        <div className="custom-container">
          <div className="admin-section-title">
            <h2>{editingProductId ? 'Edit Product' : 'Add Product'}</h2>
            {editingProductId ? (
              <button
                type="button"
                className="admin-link-button"
                onClick={() => {
                  setEditingProductId(null)
                  setProductForm({ ...emptyProductForm, categoryId: catalog.categories[0]?.id || '' })
                }}
              >
                Cancel
              </button>
            ) : null}
          </div>

          <form className="admin-form" onSubmit={saveProduct}>
            <label>
              Product name
              <input value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} required />
            </label>
            <label>
              Description
              <input
                value={productForm.subtitle}
                onChange={(event) => setProductForm({ ...productForm, subtitle: event.target.value })}
                required
              />
            </label>
            <div className="admin-form-grid">
              <label>
                Price
                <input
                  type="number"
                  min="0"
                  value={productForm.price}
                  onChange={(event) => setProductForm({ ...productForm, price: event.target.value })}
                  required
                />
              </label>
              <label>
                Old price
                <input
                  type="number"
                  min="0"
                  value={productForm.previousPrice}
                  onChange={(event) => setProductForm({ ...productForm, previousPrice: event.target.value })}
                />
              </label>
              <label>
                Stock
                <input
                  type="number"
                  min="0"
                  value={productForm.stock}
                  onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })}
                  required
                />
              </label>
              <label>
                Category
                <select
                  value={productForm.categoryId}
                  onChange={(event) => setProductForm({ ...productForm, categoryId: event.target.value })}
                  required
                >
                  <option value="">Select</option>
                  {catalog.categories
                    .filter((category) => !category.hidden)
                    .map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <label>
              Image path
              <input value={productForm.image} onChange={(event) => setProductForm({ ...productForm, image: event.target.value })} required />
            </label>
            <div className="admin-form-grid">
              <label>
                Sizes
                <input value={productForm.sizes} onChange={(event) => setProductForm({ ...productForm, sizes: event.target.value })} required />
              </label>
              <label>
                Colors
                <input
                  value={productForm.colors}
                  onChange={(event) => setProductForm({ ...productForm, colors: event.target.value })}
                  required
                />
              </label>
            </div>
            <label className="admin-check">
              <input
                type="checkbox"
                checked={productForm.hidden}
                onChange={(event) => setProductForm({ ...productForm, hidden: event.target.checked })}
              />
              Hide product
            </label>
            <button type="submit" className="btn theme-btn w-100 mt-3" disabled={loading}>
              {loading ? 'Saving...' : editingProductId ? 'Update Product' : 'Add Product'}
            </button>
          </form>
        </div>
      </section>

      <section className="section-t-space">
        <div className="custom-container">
          <div className="admin-section-title">
            <h2>Products</h2>
            <button type="button" className="admin-icon-button" onClick={loadCatalog} disabled={loading} aria-label="Refresh">
              <AdminIcon name="refresh" />
            </button>
          </div>

          <div className="admin-product-list">
            {catalog.products.map((product) => (
              <article className={`admin-product ${product.hidden ? 'is-hidden' : ''}`} key={product.id}>
                <img src={product.image} alt={product.name} />
                <div>
                  <h3>{product.name}</h3>
                  <p>{product.subtitle}</p>
                  <div className="admin-product-meta">
                    <span>${product.price}</span>
                    <span>{product.stock} stock</span>
                  </div>
                </div>
                <div className="admin-actions">
                  <button type="button" className="admin-icon-button" onClick={() => setSelectedProduct(product)} aria-label="View product">
                    <AdminIcon name="eye" />
                  </button>
                  <button type="button" className="admin-icon-button" onClick={() => editProduct(product)} aria-label="Edit product">
                    <AdminIcon name="edit" />
                  </button>
                  <button type="button" className="admin-icon-button danger" onClick={() => hideProduct(product)} aria-label="Hide product">
                    <AdminIcon name="trash" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {selectedProduct ? (
            <div className="admin-detail">
              <div className="admin-section-title">
                <h2>Product Detail</h2>
                <button type="button" className="admin-icon-button" onClick={() => setSelectedProduct(null)} aria-label="Close">
                  <AdminIcon name="close" />
                </button>
              </div>
              <img src={selectedProduct.image} alt={selectedProduct.name} />
              <h3>{selectedProduct.name}</h3>
              <p>{selectedProduct.subtitle}</p>
              <div className="admin-chip-row">
                <span>${selectedProduct.price}</span>
                <span>{selectedProduct.stock} in stock</span>
                <span>{selectedProduct.hidden ? 'Hidden' : 'Visible'}</span>
              </div>
              <div className="admin-chip-row">
                {selectedProduct.sizes.map((size) => (
                  <span key={size}>{size}</span>
                ))}
                {selectedProduct.colors.map((color) => (
                  <span key={color}>{color}</span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section-t-space">
        <div className="custom-container">
          <div className="admin-section-title">
            <h2>{editingCategoryId ? 'Edit Category' : 'Categories'}</h2>
            {editingCategoryId ? (
              <button
                type="button"
                className="admin-link-button"
                onClick={() => {
                  setEditingCategoryId(null)
                  setCategoryForm(emptyCategoryForm)
                }}
              >
                Cancel
              </button>
            ) : null}
          </div>

          <form className="admin-form" onSubmit={saveCategory}>
            <label>
              Category name
              <input value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} required />
            </label>
            <label>
              Image path
              <input value={categoryForm.image} onChange={(event) => setCategoryForm({ ...categoryForm, image: event.target.value })} required />
            </label>
            <label>
              Description
              <input
                value={categoryForm.description}
                onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })}
              />
            </label>
            <label className="admin-check">
              <input
                type="checkbox"
                checked={categoryForm.hidden}
                onChange={(event) => setCategoryForm({ ...categoryForm, hidden: event.target.checked })}
              />
              Hide category
            </label>
            <button type="submit" className="btn theme-btn w-100 mt-3" disabled={loading}>
              {editingCategoryId ? 'Update Category' : 'Add Category'}
            </button>
          </form>

          <div className="admin-category-list">
            {catalog.categories.map((category) => (
              <article className={`admin-category ${category.hidden ? 'is-hidden' : ''}`} key={category.id}>
                <img src={category.image} alt={category.name} />
                <div>
                  <h3>{category.name}</h3>
                  <p>{category.description || 'No description'}</p>
                </div>
                <div className="admin-actions">
                  <button type="button" className="admin-icon-button" onClick={() => editCategory(category)} aria-label="Edit category">
                    <AdminIcon name="edit" />
                  </button>
                  <button type="button" className="admin-icon-button danger" onClick={() => hideCategory(category)} aria-label="Hide category">
                    <AdminIcon name="trash" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-t-space section-b-space">
        <div className="custom-container">
          <div className="admin-section-title">
            <h2>Product Attributes</h2>
          </div>
          <div className="admin-form">
            <label>
              Sizes
              <input value={sizesText} onChange={(event) => setSizesText(event.target.value)} />
            </label>
            <label>
              Colors
              <input value={colorsText} onChange={(event) => setColorsText(event.target.value)} />
            </label>
            <button type="button" className="btn theme-btn w-100 mt-3" onClick={saveAttributes} disabled={loading}>
              Save Attributes
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
