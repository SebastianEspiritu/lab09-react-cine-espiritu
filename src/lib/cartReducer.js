// Pure cart logic: the same input always gives the same cart, so it is easy
// to reason about. CartProvider stores the result and saves it in the browser.

export const MAX_QUANTITY = 99

export const initialCart = { lines: [] }

// What the cart keeps from a product: enough to draw the cart page without
// asking the API again. The price here is only a reference; the server
// recalculates it when the order is created.
export function toCartLine(product, quantity = 1) {
  return {
    productId: product.id,
    name: product.name,
    price: product.price,
    imageUrl: product.imageUrl,
    category: product.category?.name ?? '',
    stock: product.stock,
    quantity,
  }
}

function clampQuantity(quantity, stock) {
  const limit = Number.isFinite(stock) && stock > 0 ? Math.min(stock, MAX_QUANTITY) : MAX_QUANTITY
  return Math.max(1, Math.min(Math.trunc(quantity) || 1, limit))
}

export function cartReducer(cart, action) {
  switch (action.type) {
    case 'add': {
      const { product, quantity = 1 } = action
      const existing = cart.lines.find((line) => line.productId === product.id)
      if (existing) {
        return {
          lines: cart.lines.map((line) =>
            line.productId === product.id
              // refresh the snapshot (price/stock may have changed) and add up
              ? { ...toCartLine(product), quantity: clampQuantity(line.quantity + quantity, product.stock) }
              : line,
          ),
        }
      }
      return { lines: [...cart.lines, toCartLine(product, clampQuantity(quantity, product.stock))] }
    }
    case 'setQuantity':
      return {
        lines: cart.lines.map((line) =>
          line.productId === action.productId ? { ...line, quantity: clampQuantity(action.quantity, line.stock) } : line,
        ),
      }
    case 'remove':
      return { lines: cart.lines.filter((line) => line.productId !== action.productId) }
    case 'updateStock':
      // After a 409 the server tells us how much is really left.
      return {
        lines: cart.lines.map((line) =>
          action.stockById[line.productId] === undefined ? line : { ...line, stock: action.stockById[line.productId] },
        ),
      }
    case 'clear':
      return initialCart
    case 'replace':
      return isValidCart(action.cart) ? action.cart : cart
    default:
      return cart
  }
}

export function isValidCart(value) {
  return Boolean(value) && Array.isArray(value.lines) && value.lines.every(
    (line) => line && typeof line.productId === 'string' && Number.isInteger(line.quantity) && line.quantity > 0,
  )
}

export function cartCount(cart) {
  return cart.lines.reduce((sum, line) => sum + line.quantity, 0)
}

export function cartTotal(cart) {
  return cart.lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
}
