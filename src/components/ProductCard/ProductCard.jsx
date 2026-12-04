import { Link } from 'react-router-dom'
import Button from '../Button/Button.jsx'
import { formatPrice } from '../../lib/adaptProduct.js'

// One product of the catalog: image, category, name, price and stock,
// "Add to cart" for everyone, and edit/delete only for staff (delete asks first).
function ProductCard({ product, canManage, quantityInCart, onAddToCart, isConfirming, isDeleting, actionsDisabled, onAskDelete, onCancelDelete, onConfirmDelete }) {
  const detailPath = `/shop/products/${product.id}`
  const canAddMore = product.isAvailable && quantityInCart < product.stock

  return (
    <article className={`product-card${isDeleting ? ' is-deleting' : ''}`} aria-labelledby={`product-${product.id}-name`}>
      <Link to={detailPath} tabIndex={-1} aria-hidden="true">
        {product.imageUrl ? (
          <img className="product-card-image" src={product.imageUrl} alt="" loading="lazy" width="600" height="600" />
        ) : (
          <div className="product-card-image product-card-image--empty">🛍</div>
        )}
      </Link>

      <div className="product-card-body">
        {product.category && (
          <p className="product-card-category" title={product.category.description}>{product.category.name}</p>
        )}
        <h3 className="product-card-name" id={`product-${product.id}-name`}>
          <Link to={detailPath}>{product.name}</Link>
        </h3>
        {product.description && <p className="product-card-description">{product.description}</p>}

        <div className="product-card-meta">
          <p className="product-card-price">{formatPrice(product.price)}</p>
          <p className={`stock-badge${product.isAvailable ? '' : ' stock-badge--out'}`}>
            {product.isAvailable ? `${product.stock} in stock` : 'Sold out'}
          </p>
        </div>

        <Button
          className="product-card-add"
          onClick={() => onAddToCart(product)}
          disabled={!canAddMore}
          aria-label={`Add ${product.name} to the cart`}
        >
          {!product.isAvailable ? 'Sold out' : canAddMore ? `Add to cart${quantityInCart ? ` (${quantityInCart})` : ''}` : 'All units in cart'}
        </Button>

        {canManage && (
        <div className="cluster product-card-actions">
          {isConfirming ? (
            <>
              <Button className="button--danger" onClick={onConfirmDelete} disabled={isDeleting} aria-label={`Confirm deleting ${product.name}`}>
                {isDeleting ? 'Deleting…' : 'Confirm'}
              </Button>
              <Button variant="ghost" onClick={onCancelDelete} disabled={isDeleting}>Cancel</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" to={`/shop/${product.id}/edit`} aria-label={`Edit ${product.name}`}>Edit</Button>
              <Button variant="ghost" onClick={onAskDelete} disabled={actionsDisabled} aria-label={`Delete ${product.name}`}>Delete</Button>
            </>
          )}
        </div>
        )}
      </div>
    </article>
  )
}

export default ProductCard
