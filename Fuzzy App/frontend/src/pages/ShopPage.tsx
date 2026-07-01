import { useCallback, useEffect, useMemo, useState } from 'react'
import { adminApi, type AdminProduct } from '../lib/adminApi'
import { getWishlist, toggleWishlist } from '../lib/shopStore'

function formatMoney(value: number) {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`
}

function ProductCard({
  isWishlisted,
  onToggleWishlist,
  product,
}: {
  isWishlisted: boolean
  onToggleWishlist: (product: AdminProduct) => void
  product: AdminProduct
}) {
  const color = product.colors[0] || 'Default'

  return (
    <div className="col-6">
      <div
        className="product-box"
        data-product-id={product.id}
        data-product-name={product.name}
        data-product-subtitle={product.subtitle}
        data-product-price={product.price}
        data-product-previous-price={product.previousPrice || ''}
        data-product-image={product.image}
        data-product-color={color}
      >
        <div className="product-box-img">
          <a href="product-details.html">
            <img className="img" src={product.image} alt={product.name} />
          </a>
          <div className="cart-box">
            <a href="cart.html" className="cart-bag">
              <i className="iconsax bag" data-icon="basket-2"></i>
            </a>
          </div>
        </div>
        <button
          className={`like-btn wishlist-toggle ${isWishlisted ? 'animate active' : 'inactive'}`}
          type="button"
          data-wishlist-managed
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onToggleWishlist(product)
          }}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        >
          <img className="outline-icon" src="/assets/images/svg/like.svg" alt="like" />
          <img className="fill-icon" src="/assets/images/svg/like-fill.svg" alt="like" />
          <div className="effect-group">
            <span className="effect"></span>
            <span className="effect"></span>
            <span className="effect"></span>
            <span className="effect"></span>
            <span className="effect"></span>
          </div>
        </button>
        <div className="product-box-detail">
          <h4>{product.name}</h4>
          <h5>{product.subtitle}</h5>
          <div className="bottom-panel">
            <div className="price">
              <h4>
                {formatMoney(product.price)}
                {product.previousPrice ? <del className="pev-price">{formatMoney(product.previousPrice)}</del> : null}
              </h4>
            </div>
            <div className="rating">
              <img src="/assets/images/svg/Star.svg" alt="star" />
              <h6>4.5</h6>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ShopPage() {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(() => new Set(getWishlist().map((item) => item.id)))
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const catalog = await adminApi.getStorefrontCatalog()
      setProducts(catalog.products.filter((product) => !product.hidden))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Cannot load products')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadProducts()

    window.addEventListener('fuzzy-admin-change', loadProducts)
    return () => window.removeEventListener('fuzzy-admin-change', loadProducts)
  }, [loadProducts])

  useEffect(() => {
    const refreshWishlist = () => setWishlistIds(new Set(getWishlist().map((item) => item.id)))

    window.addEventListener('fuzzy-store-change', refreshWishlist)
    return () => window.removeEventListener('fuzzy-store-change', refreshWishlist)
  }, [])

  const updateWishlist = (product: AdminProduct) => {
    toggleWishlist({
      id: product.id,
      name: product.name,
      subtitle: product.subtitle,
      price: product.price,
      previousPrice: product.previousPrice,
      image: product.image,
      color: product.colors[0] || 'Default',
    })
    setWishlistIds(new Set(getWishlist().map((item) => item.id)))
  }

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return products

    return products.filter((product) =>
      [product.name, product.subtitle, product.categoryId, ...product.colors].some((value) =>
        value.toLowerCase().includes(term),
      ),
    )
  }, [products, search])

  return (
    <>
      <header className="section-t-space">
        <div className="custom-container">
          <div className="header-panel">
            <a href="categories.html">
              <i className="iconsax back-btn" data-icon="arrow-left"></i>
            </a>
            <h3>Shop</h3>
            <a href="notification.html" className="notification">
              <i className="iconsax notification-icon" data-icon="bell-2"></i>
            </a>
          </div>
        </div>
      </header>
      <section>
        <div className="custom-container">
          <form className="theme-form search-head" onSubmit={(event) => event.preventDefault()}>
            <div className="form-group">
              <div className="form-input">
                <input
                  type="text"
                  className="form-control search"
                  id="inputusername"
                  placeholder="Search here..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <i className="iconsax search-icon" data-icon="search-normal-2"></i>
              </div>
            </div>
          </form>
        </div>
      </section>
      <section className="section-b-space">
        <div className="custom-container">
          {error ? <p className="admin-alert error">{error}</p> : null}
          {loading ? (
            <div className="empty-content">
              <h2>Loading products...</h2>
            </div>
          ) : filteredProducts.length ? (
            <div className="row g-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  product={product}
                  isWishlisted={wishlistIds.has(product.id)}
                  onToggleWishlist={updateWishlist}
                  key={product.id}
                />
              ))}
            </div>
          ) : (
            <div className="empty-content">
              <h2>No products found</h2>
              <a href="admin-dashboard.html" className="btn theme-btn">
                Add Product
              </a>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
