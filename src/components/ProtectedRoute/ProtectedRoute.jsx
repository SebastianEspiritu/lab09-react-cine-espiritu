import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth.js'
import Button from '../Button/Button.jsx'

// Screens that need identity. Without a session → login (and back here after).
// With `requireStaff`, customers see a 403 notice. This only hides screens:
// the API protects the same data with IsAuthenticated / IsStaffOrReadOnly.
function ProtectedRoute({ children, requireStaff = false }) {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
  }

  if (requireStaff && !user.isStaff) {
    return (
      <section className="empty-state" role="alert">
        <p className="empty-state-icon" aria-hidden="true">🔒</p>
        <h1>Staff only</h1>
        <p className="muted-text">Your account ({user.username}) can buy, but it can't change the catalog.</p>
        <Button to="/shop">Back to the shop</Button>
      </section>
    )
  }

  return children
}

export default ProtectedRoute
