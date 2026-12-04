import { createContext } from 'react'

// The shopping cart shared by every screen. Provided by CartProvider, read with useCart().
const CartContext = createContext(null)

export default CartContext
