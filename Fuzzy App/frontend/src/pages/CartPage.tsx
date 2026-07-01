import { useMemo, useState } from 'react'
import { cartTotal, getCart, saveCart, type CartItem } from '../lib/shopStore'

function formatMoney(value: number) {
  return `$${value.toFixed(2)}`
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>(() => getCart())
  const selectedTotal = useMemo(() => cartTotal(items), [items])
  const selectedCount = items.filter((item) => item.selected).length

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

  const toggleSelected = (productId: string) => {
    updateItems(items.map((item) => (item.id === productId ? { ...item, selected: !item.selected } : item)))
  }

  const removeItem = (productId: string) => {
    updateItems(items.filter((item) => item.id !== productId))
  }

  return (
    <>
      <header className="section-t-space">
        <div className="custom-container">
          <div className="header-panel">
            <a href="landing.html">
              <i className="iconsax back-btn" data-icon="arrow-left"></i>
            </a>
            <h3>Cart</h3>
          </div>
        </div>
      </header>
      <section>
        <div className="custom-container">
          {items.length === 0 ? (
            <div className="empty-content">
              <h2>Your cart is empty</h2>
              <a href="landing.html" className="btn theme-btn">
                Continue Shopping
              </a>
            </div>
          ) : (
            <ul className="horizontal-product-list">
              {items.map((item) => (
                <li className="cart-product-box" key={item.id}>
                  <div className="horizontal-product-box cart-managed-box">
                    <label className="cart-select">
                      <input
                        type="checkbox"
                        checked={item.selected}
                        onChange={() => toggleSelected(item.id)}
                        aria-label={`Select ${item.name}`}
                      />
                    </label>
                    <div className="horizontal-product-img">
                      <a href="product-details.html">
                        <img className="img-fluid img" src={item.image} alt={item.name} />
                      </a>
                    </div>
                    <div className="horizontal-product-details">
                      <div className="d-flex align-items-center justify-content-between">
                        <a href="product-details.html">
                          <h4>{item.name}</h4>
                        </a>
                        <button className="icon-button trash-button" type="button" onClick={() => removeItem(item.id)}>
                          <i className="iconsax trash" data-icon="trash"></i>
                        </button>
                      </div>
                      <ul className="product-info">
                        <li>Qty : {item.quantity}</li>
                        <li>
                          <span className="product-color color1"></span>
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
      {items.length > 0 ? (
        <div className="pay-popup">
          <div className="price-items">
            <h6>Total price ({selectedCount} selected)</h6>
            <h2>{formatMoney(selectedTotal)}</h2>
          </div>
          <a href="checkout.html" className={`btn btn-lg theme-btn pay-btn mt-0 ${selectedCount ? '' : 'disabled'}`}>
            Checkout
          </a>
        </div>
      ) : null}
      <section className="panel-space"></section>
    </>
  )
}
