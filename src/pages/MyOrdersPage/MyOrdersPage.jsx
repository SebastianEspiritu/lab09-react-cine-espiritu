import { useLocation } from 'react-router-dom'
import Button from '../../components/Button/Button.jsx'
import ErrorMessage from '../../components/ErrorMessage/ErrorMessage.jsx'
import useAuth from '../../hooks/useAuth.js'
import useMyOrders from '../../hooks/useMyOrders.js'
import { formatPrice } from '../../lib/adaptProduct.js'

const dateFormatter = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeStyle: 'short' })

// "My orders": protected screen; the API also filters by the token's user.
function MyOrdersPage() {
  const { user } = useAuth()
  const { status, orders, error, reload } = useMyOrders()
  const createdOrderId = useLocation().state?.createdOrderId

  return (
    <section className="manage-page" aria-labelledby="orders-title" aria-busy={status === 'loading'}>
      <div className="manage-header">
        <div>
          <p className="section-label">Cinema shop</p>
          <h1 id="orders-title">My orders</h1>
          <p className="muted-text">Orders of {user.fullName} · GET /orders/ with your token</p>
        </div>
        <Button variant="ghost" onClick={reload} disabled={status === 'loading'}>Reload</Button>
      </div>

      {status === 'loading' && (
        <div className="orders-list" role="status" aria-label="Loading orders">
          {Array.from({ length: 3 }, (_, index) => <div key={index} className="skeleton-block order-skeleton" aria-hidden="true" />)}
        </div>
      )}

      {status === 'error' && (
        <ErrorMessage title="We couldn't load your orders" error={error} hint="Check that the Django API is running." onRetry={reload} />
      )}

      {status === 'ready' && orders.length === 0 && (
        <div className="empty-state" role="status">
          <p className="empty-state-icon" aria-hidden="true">🧾</p>
          <h2>No orders yet</h2>
          <Button to="/shop">Go to the shop</Button>
        </div>
      )}

      {status === 'ready' && orders.length > 0 && (
        <ol className="orders-list">
          {orders.map((order) => (
            <li key={order.id} className={`order-card${order.id === createdOrderId ? ' is-new' : ''}`}>
              <header className="order-card-header">
                <h2>Order #{order.id}</h2>
                <span className={`order-status order-status--${order.status}`}>{order.statusLabel}</span>
                <time dateTime={order.createdAt}>{dateFormatter.format(new Date(order.createdAt))}</time>
              </header>
              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.id}>
                    <span>{item.quantity} × {item.name}</span>
                    <span className="muted-text">{formatPrice(item.unitPrice)} each</span>
                    <span>{formatPrice(item.subtotal)}</span>
                  </li>
                ))}
              </ul>
              <p className="order-total">Total confirmed by the server: <strong>{formatPrice(order.total)}</strong></p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

export default MyOrdersPage
