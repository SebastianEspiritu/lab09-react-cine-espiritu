import { Link, NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth.js'
import useCart from '../../hooks/useCart.js'

// Right side of the header: cart counter, who is inside and "Log out".
function UserMenu() {
  const { user, isAuthenticated, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/shop')
  }

  return (
    <div className="user-menu">
      <NavLink className="cart-link" to="/cart" aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
        <span aria-hidden="true">🛒</span>
        <span className="cart-count" aria-hidden="true">{count}</span>
      </NavLink>

      {isAuthenticated ? (
        <>
          <NavLink className="user-link" to="/orders">My orders</NavLink>
          <span className="user-name" title={user.email || undefined}>
            <span aria-hidden="true">👤</span> {user.fullName}
            {user.isStaff && <span className="staff-tag">staff</span>}
          </span>
          <button type="button" className="logout-button" onClick={handleLogout}>Log out</button>
        </>
      ) : (
        <Link className="login-link" to="/login">Log in</Link>
      )}
    </div>
  )
}

export default UserMenu
