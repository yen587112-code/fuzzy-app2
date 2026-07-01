import { useEffect, useState } from 'react'
import { addToCart, getWishlist, removeFromWishlist, type ShopProduct } from '../lib/shopStore'

function formatMoney(value: number) {
  return `$${value.toFixed(2)}`
}

export default function WishlistPage() {
  const [items, setItems] = useState<ShopProduct[]>(() => getWishlist())

  useEffect(() => {
    const refreshWishlist = () => setItems(getWishlist())

    window.addEventListener('fuzzy-store-change', refreshWishlist)
    return () => window.removeEventListener('fuzzy-store-change', refreshWishlist)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => window.init_iconsax?.(), 80)
    return () => window.clearTimeout(timer)
  }, [items])

  const removeItem = (productId: string) => {
    removeFromWishlist(productId)
    setItems(getWishlist())
  }

  const moveToCart = (item: ShopProduct) => {
    addToCart(item)
    removeItem(item.id)
  }

  return (
    <>
      <header className="section-t-space">
        <div className="custom-container">
          <div className="header-panel">
            <a href="profile.html">
              <i className="iconsax back-btn" data-icon="arrow-left"></i>
            </a>
            <h3>Wishlist</h3>
          </div>
        </div>
      </header>
      <section>
        <div className="custom-container">
          {items.length === 0 ? (
            <div className="empty-content">
              <h2>Your wishlist is empty</h2>
              <a href="landing.html" className="btn theme-btn">
                Find Products
              </a>
            </div>
          ) : (
            <div className="row g-3">
              {items.map((item) => (
                <div className="col-12" key={item.id}>
                  <div className="horizontal-product-box">
                    <a href="product-details.html" className="horizontal-product-img">
                      <img className="img-fluid img" src={item.image} alt={item.name} />
                    </a>
                    <div className="horizontal-product-details">
                      <div className="d-flex align-items-center justify-content-between">
                        <h4>{item.name}</h4>
                        <button className="close-button" type="button" onClick={() => removeItem(item.id)}>
                          <i className="iconsax" data-icon="add"></i>
                        </button>
                      </div>
                      <h5>{item.subtitle}</h5>
                      <div className="d-flex align-items-center justify-content-between mt-3">
                        <div className="d-flex align-items-center gap-2">
                          <h3 className="fw-semibold">
                            {formatMoney(item.price)}
                            {item.previousPrice ? (
                              <del className="light-text fw-normal">{formatMoney(item.previousPrice)}</del>
                            ) : null}
                          </h3>
                        </div>
                        <button className="cart-bag" type="button" data-cart-managed onClick={() => moveToCart(item)}>
                          <i className="iconsax bag" data-icon="basket-2"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="panel-space"></section>
      <div className="navbar-menu">
        <ul>
          <li>
            <a href="landing.html">
              <div className="icon">
                <img className="unactive" src="/assets/images/svg/home.svg" alt="home" />
                <img className="active" src="/assets/images/svg/home-fill.svg" alt="home" />
              </div>
            </a>
          </li>
          <li>
            <a href="categories.html">
              <div className="icon">
                <img className="unactive" src="/assets/images/svg/categories.svg" alt="categories" />
                <img className="active" src="/assets/images/svg/categories-fill.svg" alt="categories" />
              </div>
            </a>
          </li>
          <li>
            <a href="cart.html">
              <div className="icon">
                <img className="unactive" src="/assets/images/svg/bag.svg" alt="bag" />
                <img className="active" src="/assets/images/svg/bag-fill.svg" alt="bag" />
              </div>
            </a>
          </li>
          <li className="active">
            <a href="wishlist.html">
              <div className="icon">
                <img className="unactive" src="/assets/images/svg/heart.svg" alt="heart" />
                <img className="active" src="/assets/images/svg/heart-fill.svg" alt="heart" />
              </div>
            </a>
          </li>
          <li>
            <a href="profile.html">
              <div className="icon">
                <img className="unactive" src="/assets/images/svg/profile.svg" alt="profile" />
                <img className="active" src="/assets/images/svg/profile-fill.svg" alt="profile" />
              </div>
            </a>
          </li>
        </ul>
      </div>
    </>
  )
}
