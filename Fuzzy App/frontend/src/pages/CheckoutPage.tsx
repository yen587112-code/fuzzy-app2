import { useMemo, useState } from 'react'
import { cartTotal, getCart, saveCart, type CartItem } from '../lib/shopStore'

const SHIPPING_CHARGE = 20

function formatMoney(value: number) {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`
}

function colorStyle(color?: string) {
  const normalized = color?.trim().toLowerCase()
  const cssColors: Record<string, string> = {
    black: '#000000',
    blue: '#3d79aa',
    brown: '#805333',
    gray: '#8e9aa6',
    grey: '#8e9aa6',
    olive: '#7b8053',
    white: '#ffffff',
  }

  return normalized && cssColors[normalized] ? { backgroundColor: cssColors[normalized] } : undefined
}

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>(() => getCart())
  const selectedItems = useMemo(() => items.filter((item) => item.selected), [items])
  const subtotal = useMemo(() => cartTotal(items), [items])
  const shippingCharge = selectedItems.length ? SHIPPING_CHARGE : 0
  const grandTotal = subtotal + shippingCharge

  const updateItems = (nextItems: CartItem[]) => {
    setItems(nextItems)
    saveCart(nextItems)
  }

  const updateQuantity = (productId: string, quantity: number) => {
    updateItems(
      items.map((item) =>
        item.id === productId ? { ...item, quantity: Math.max(1, Math.min(10, quantity)) } : item,
      ),
    )
  }

  const removeItem = (productId: string) => {
    updateItems(items.filter((item) => item.id !== productId))
  }

  return (
    <>
      <header className="section-t-space">
        <div className="custom-container">
          <div className="header-panel">
            <a href="cart.html">
              <i className="iconsax back-btn" data-icon="arrow-left"></i>
            </a>
            <h3>Checkout</h3>
            <a href="wishlist.html">
              <i className="iconsax icons" data-icon="heart"></i>
            </a>
          </div>
        </div>
      </header>
      <section>
        <div className="custom-container">
          <div className="address-section">
            <h2>Shipping Address</h2>
            <div className="shipping-address p-3 mt-3">
              <div className="address-icon">
                <img className="icon" src="/assets/images/svg/location-white.svg" alt="location" />
              </div>
              <div className="address-details">
                <div className="d-block w-75">
                  <h2>Home</h2>
                  <h4 className="light-text fw-medium">790 Hyde Park Rd, Ontario</h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section>
        <div className="custom-container">
          {selectedItems.length === 0 ? (
            <div className="empty-content">
              <h2>No products selected</h2>
              <a href="cart.html" className="btn theme-btn">
                Back to Cart
              </a>
            </div>
          ) : (
            <ul className="horizontal-product-list">
              {selectedItems.map((item) => (
                <li className="cart-product-box" key={item.id}>
                  <div className="horizontal-product-box">
                    <div className="horizontal-product-img">
                      <img className="img-fluid img" src={item.image} alt={item.name} />
                    </div>
                    <div className="horizontal-product-details">
                      <div className="d-flex align-items-center justify-content-between">
                        <h4>{item.name}</h4>
                        <button className="icon-button trash-button" type="button" onClick={() => removeItem(item.id)}>
                          <i className="iconsax trash" data-icon="trash"></i>
                        </button>
                      </div>
                      <ul className="product-info">
                        <li>Qty : {item.quantity}</li>
                        <li>
                          <span className="product-color" style={colorStyle(item.color)}></span>
                          {item.color || 'Default'}
                        </li>
                      </ul>
                      <div className="d-flex align-items-center justify-content-between mt-3">
                        <div className="d-flex align-items-center gap-2">
                          <h3 className="fw-semibold">
                            {formatMoney(item.price)}
                            {item.previousPrice ? (
                              <del className="light-text fw-normal">{formatMoney(item.previousPrice)}</del>
                            ) : null}
                          </h3>
                        </div>
                        <div className="plus-minus">
                          <button
                            className="plus-minus-button"
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >
                            <i className="iconsax" data-icon="minus"></i>
                          </button>
                          <input
                            type="number"
                            value={item.quantity}
                            min="1"
                            max="10"
                            onChange={(event) => updateQuantity(item.id, Number(event.target.value || 1))}
                          />
                          <button
                            className="plus-minus-button"
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            <i className="iconsax" data-icon="add"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <section className="">
        <div className="custom-container">
          <div className="shipping-section">
            <h2>Choose Shipping</h2>
            <a href="shipping.html" className="shipping-type p-3 mt-3">
              <div className="d-flex align-items-center gap-2">
                <i className="iconsax icon" data-icon="truck-fast"></i>
                <h4>Choose Shipping Type</h4>
              </div>
              <i className="iconsax icon" data-icon="chevron-right"></i>
            </a>
          </div>
        </div>
      </section>
      <section>
        <div className="custom-container">
          <div className="apply-coupon">
            <h2 className="theme-color">apply Coupon</h2>
            <a href="coupon.html" className="coupon-code">
              <div>
                <h6>#GOOGLE20</h6>
              </div>
              <i className="iconsax icon" data-icon="chevron-right"></i>
            </a>
          </div>
        </div>
      </section>
      <section className="bill-details section-b-space">
        <div className="custom-container">
          <div className="total-detail">
            <div className="sub-total d-flex justify-content-between">
              <h5 className="light-text">Sub Total</h5>
              <h4 className="fw-medium">{formatMoney(subtotal)}</h4>
            </div>
            <div className="sub-total mt-3 d-flex justify-content-between">
              <h5 className="light-text">Shipping charge</h5>
              <h4 className="fw-medium">{shippingCharge ? `$${shippingCharge.toFixed(2)}` : '$0.00'}</h4>
            </div>
            <div className="sub-total mt-3 mb-3 d-flex justify-content-between">
              <h5 className="fw-medium light-text">Discount (10%)</h5>
              <h4 className="fw-medium">$0.00</h4>
            </div>
            <div className="grand-total pt-3 d-flex justify-content-between">
              <h5 className="fw-medium">Grand Total</h5>
              <h4 className="fw-semibold amount">{formatMoney(grandTotal)}</h4>
            </div>
          </div>
          <a href="shipping-address.html" className={`btn theme-btn w-100 ${selectedItems.length ? '' : 'disabled'}`}>
            Continue to Payment
          </a>
        </div>
      </section>
    </>
  )
}
