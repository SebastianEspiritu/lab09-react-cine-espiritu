import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../../components/Button/Button.jsx'
import QuantityStepper from '../../components/QuantityStepper/QuantityStepper.jsx'
import useAuth from '../../hooks/useAuth.js'
import useCart from '../../hooks/useCart.js'
import { formatPrice } from '../../lib/adaptProduct.js'
import orderService from '../../services/orderService.js'

// The cart: lines, quantities and an ESTIMATED total. The real total is the
// one the server calculates when it creates the order.
function CartPage({ onNotify }) {
  const { lines, count, total, setQuantity, remove, clear, updateStock } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [isPlacing, setIsPlacing] = useState(false)
  const [orderError, setOrderError] = useState(null)

  async function placeOrder() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/cart' } })
      return
    }
    setIsPlacing(true)
    setOrderError(null)
    try {
      const order = await orderService.create(lines)
      clear()
      onNotify(`✅ Order #${order.id} created · ${formatPrice(order.total)}`, 'success')
      navigate('/orders', { state: { createdOrderId: order.id } })
    } catch (error) {
      // 409: some product ran out. Keep the cart and show what is left.
      const unavailable = error.data?.unavailable ?? []
      if (unavailable.length > 0) {
        updateStock(Object.fromEntries(unavailable.map((item) => [String(item.product_id), item.available])))
      }
      setOrderError({ message: error.message, unavailable })
      setIsPlacing(false)
    }
  }

  if (lines.length === 0) {
    return (
      <section className="empty-state" role="status">
        <p className="empty-state-icon" aria-hidden="true">🛒</p>
        <h1>Your cart is empty</h1>
        <p className="muted-text">Add snacks, drinks or merch from the shop.</p>
        <Button to="/shop">Go to the shop</Button>
      </section>
    )
  }

  // After a 409 the cart knows the real stock: don't let the user resend a cart that can't succeed.
  const hasShortLines = lines.some((line) => Number.isFinite(line.stock) && line.quantity > line.stock)
  const shortById = Object.fromEntries((orderError?.unavailable ?? []).map((item) => [String(item.product_id), item]))

  return (
    <section className="manage-page cart-page" aria-labelledby="cart-title">
      <div className="manage-header">
        <div>
          <p className="section-label">Cinema shop</p>
          <h1 id="cart-title">Your cart</h1>
          <p className="muted-text">{count} {count === 1 ? 'item' : 'items'} · saved in this browser</p>
        </div>
        <Button variant="ghost" onClick={clear} disabled={isPlacing}>Empty cart</Button>
      </div>

      {orderError && (
        <div className="alert alert--danger" role="alert">
          <p><strong>The order was not created.</strong> {orderError.message}</p>
        </div>
      )}

      <div className="cart-layout">
        <ul className="cart-lines">
          {lines.map((line) => {
            const short = shortById[line.productId]
            return (
              <li key={line.productId} className={`cart-line${short ? ' cart-line--short' : ''}`}>
                {line.imageUrl
                  ? <img className="cart-line-image" src={line.imageUrl} alt="" width="80" height="80" />
                  : <div className="cart-line-image product-card-image--empty" aria-hidden="true">🛍</div>}
                <div className="cart-line-info">
                  <p className="product-card-category">{line.category}</p>
                  <Link className="cart-line-name" to={`/shop/products/${line.productId}`}>{line.name}</Link>
                  <p className="muted-text">{formatPrice(line.price)} each</p>
                  {short && (
                    <p className="form-error">
                      {short.available === 0 ? 'Sold out: remove it to continue.' : `Only ${short.available} left: lower the quantity.`}
                    </p>
                  )}
                </div>
                <QuantityStepper
                  value={line.quantity}
                  max={line.stock > 0 ? line.stock : line.quantity}
                  onChange={(quantity) => setQuantity(line.productId, quantity)}
                  label={`Quantity of ${line.name}`}
                  disabled={isPlacing}
                />
                <p className="cart-line-subtotal">{formatPrice(line.price * line.quantity)}</p>
                <button type="button" className="cart-line-remove" onClick={() => remove(line.productId)} aria-label={`Remove ${line.name}`} disabled={isPlacing}>✕</button>
              </li>
            )
          })}
        </ul>

        <aside className="cart-summary" aria-label="Order summary">
          <h2>Summary</h2>
          <dl>
            <div><dt>Items</dt><dd>{count}</dd></div>
            <div className="cart-summary-total"><dt>Estimated total</dt><dd>{formatPrice(total)}</dd></div>
          </dl>
          <p className="cart-summary-note">
            ⓘ This total is <strong>provisional</strong>: it uses the prices you saw. The server recalculates prices,
            checks the stock and confirms the final total when the order is created.
          </p>
          <Button onClick={placeOrder} disabled={isPlacing || hasShortLines}>
            {isPlacing ? 'Placing order…' : isAuthenticated ? 'Place order' : 'Log in to order'}
          </Button>
          <Button variant="ghost" to="/shop">Keep shopping</Button>
        </aside>
      </div>
    </section>
  )
}

export default CartPage
