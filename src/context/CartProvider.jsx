import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { cartCount, cartReducer, cartTotal, initialCart, isValidCart } from '../lib/cartReducer.js'
import { readStored, writeStored } from '../lib/storage.js'
import CartContext from './CartContext.js'

export const CART_STORAGE_KEY = 'cinema-espiritu:cart'

function readCart() {
  const stored = readStored(CART_STORAGE_KEY, initialCart)
  return isValidCart(stored) ? stored : initialCart
}

// The cart lives ABOVE the routes (in main.jsx), so the header counter, the
// catalog, the product page and the cart page all read the same object.
// Every change is saved in localStorage, so it survives a reload.
function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, undefined, readCart)

  useEffect(() => {
    writeStored(CART_STORAGE_KEY, cart)
  }, [cart])

  // Another tab changed the cart: show the same one here.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === CART_STORAGE_KEY) dispatch({ type: 'replace', cart: readCart() })
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const add = useCallback((product, quantity = 1) => dispatch({ type: 'add', product, quantity }), [])
  const setQuantity = useCallback((productId, quantity) => dispatch({ type: 'setQuantity', productId, quantity }), [])
  const remove = useCallback((productId) => dispatch({ type: 'remove', productId }), [])
  const clear = useCallback(() => dispatch({ type: 'clear' }), [])
  const updateStock = useCallback((stockById) => dispatch({ type: 'updateStock', stockById }), [])

  const value = useMemo(() => ({
    lines: cart.lines,
    count: cartCount(cart),
    total: cartTotal(cart),
    add,
    setQuantity,
    remove,
    clear,
    updateStock,
  }), [cart, add, setQuantity, remove, clear, updateStock])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider
