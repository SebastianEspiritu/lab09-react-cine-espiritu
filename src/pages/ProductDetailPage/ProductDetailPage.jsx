import { useState } from 'react'
import { useParams } from 'react-router-dom'
import Button from '../../components/Button/Button.jsx'
import ErrorMessage from '../../components/ErrorMessage/ErrorMessage.jsx'
import QuantityStepper from '../../components/QuantityStepper/QuantityStepper.jsx'
import useCart from '../../hooks/useCart.js'
import useProduct from '../../hooks/useProduct.js'
import { formatPrice } from '../../lib/adaptProduct.js'

// /shop/products/:productId — one product with its category, and "Add to cart".
function ProductDetailPage({ onNotify }) {
  const { productId } = useParams()
  const { status, product, error, reload } = useProduct(productId)
  const { lines, add } = useCart()
  const [quantity, setQuantity] = useState(1)

  const inCart = lines.find((line) => line.productId === productId)?.quantity ?? 0

  function handleAdd() {
    add(product, quantity)
    onNotify(`🛒 ${quantity} × “${product.name}” added to the cart`, 'success')
    setQuantity(1)
  }

  return (
    <section className="manage-page" aria-busy={status === 'loading'}>
      <Button variant="ghost" to="/shop">← Back to the catalog</Button>

      {status === 'loading' && (
        <div className="product-detail" role="status" aria-label="Loading product">
          <div className="skeleton-block product-detail-image" />
          <div>
            <div className="skeleton-block skeleton-line skeleton-line--short" />
            <div className="skeleton-block skeleton-line" />
            <div className="skeleton-block skeleton-line" />
          </div>
        </div>
      )}

      {status === 'error' && (
        <ErrorMessage title="We couldn't load this product" error={error} hint="It may have been removed from the catalog." onRetry={reload} />
      )}

      {status === 'ready' && (
        <article className="product-detail">
          {product.imageUrl
            ? <img className="product-detail-image" src={product.imageUrl} alt={product.name} width="600" height="600" />
            : <div className="product-detail-image product-card-image--empty" aria-hidden="true">🛍</div>}

          <div className="product-detail-body">
            {product.category && <p className="product-card-category">{product.category.name}</p>}
            <h1>{product.name}</h1>
            <p className="product-detail-price">{formatPrice(product.price)}</p>
            {product.description && <p>{product.description}</p>}
            {product.category?.description && <p className="muted-text">{product.category.description}</p>}

            <p className={`stock-badge${product.isAvailable ? '' : ' stock-badge--out'}`}>
              {product.isAvailable ? `${product.stock} in stock` : 'Sold out'}
            </p>

            {product.isAvailable && (
              <div className="cluster product-detail-buy">
                <QuantityStepper value={quantity} max={Math.max(1, product.stock - inCart)} onChange={setQuantity} />
                <Button onClick={handleAdd} disabled={inCart >= product.stock}>Add to cart</Button>
              </div>
            )}
            {inCart > 0 && (
              <p className="muted-text">
                You already have {inCart} in your cart. <Button variant="ghost" to="/cart">Go to cart</Button>
              </p>
            )}
          </div>
        </article>
      )}
    </section>
  )
}

export default ProductDetailPage
