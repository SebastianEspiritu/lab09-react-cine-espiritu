import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import Footer from './components/Footer/Footer.jsx'
import Header from './components/Header/Header.jsx'
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute.jsx'
import Toast from './components/Toast/Toast.jsx'
import useToast from './hooks/useToast.js'
import CartPage from './pages/CartPage/CartPage.jsx'
import CatalogPage from './pages/CatalogPage/CatalogPage.jsx'
import HomePage from './pages/HomePage/HomePage.jsx'
import LoginPage from './pages/LoginPage/LoginPage.jsx'
import MovieFormPage from './pages/MovieFormPage/MovieFormPage.jsx'
import MoviesPage from './pages/MoviesPage/MoviesPage.jsx'
import MyOrdersPage from './pages/MyOrdersPage/MyOrdersPage.jsx'
import NotFoundPage from './pages/NotFoundPage/NotFoundPage.jsx'
import ProductDetailPage from './pages/ProductDetailPage/ProductDetailPage.jsx'
import ProductFormPage from './pages/ProductFormPage/ProductFormPage.jsx'

// v2: since Lab 12 the ids come from the API (numbers), not the old slugs.
const FAVORITES_STORAGE_KEY = 'cinema-espiritu:favorites:v2'

function readStoredFavorites() {
  try {
    const storedValue = JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY))
    return Array.isArray(storedValue) ? storedValue.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

function App() {
  // Header (the counter) and the pages are siblings, so favorites and the
  // toast live in their closest common ancestor: App.
  const [favoriteIds, setFavoriteIds] = useState(readStoredFavorites)
  const { toast, showToast, hideToast } = useToast(3000)

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds))
    } catch {
      // Storage may be unavailable (private mode or full); favorites still work in memory.
    }
  }, [favoriteIds])

  function toggleFavorite(movie) {
    const wasFavorite = favoriteIds.includes(movie.id)

    setFavoriteIds((currentIds) =>
      currentIds.includes(movie.id)
        ? currentIds.filter((id) => id !== movie.id)
        : [...currentIds, movie.id],
    )
    showToast(
      wasFavorite ? `☆ “${movie.title}” removed from favorites` : `★ “${movie.title}” added to favorites`,
      wasFavorite ? 'info' : 'success',
    )
  }

  // A deleted movie can't stay in the favorites counter.
  function forgetFavorite(movieId) {
    setFavoriteIds((currentIds) => currentIds.filter((id) => id !== movieId))
  }

  return (
    <>
      <Header favoritesCount={favoriteIds.length} />
      <main className="container main-content" id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage favoriteIds={favoriteIds} onToggleFavorite={toggleFavorite} />} />
          {/* Lab 15: changing movies is staff-only in the API, so the screens are too */}
          <Route path="/manage" element={<ProtectedRoute requireStaff><MoviesPage onNotify={showToast} onMovieDeleted={forgetFavorite} /></ProtectedRoute>} />
          <Route path="/manage/new" element={<ProtectedRoute requireStaff><MovieFormPage onNotify={showToast} /></ProtectedRoute>} />
          {/* Shop (Lab 13 + 14) */}
          <Route path="/shop" element={<CatalogPage onNotify={showToast} />} />
          <Route path="/shop/products/:productId" element={<ProductDetailPage onNotify={showToast} />} />
          <Route path="/cart" element={<CartPage onNotify={showToast} />} />
          <Route path="/login" element={<LoginPage onNotify={showToast} />} />
          <Route path="/orders" element={<ProtectedRoute><MyOrdersPage /></ProtectedRoute>} />
          <Route path="/shop/new" element={<ProtectedRoute requireStaff><ProductFormPage onNotify={showToast} /></ProtectedRoute>} />
          <Route path="/shop/:productId/edit" element={<ProtectedRoute requireStaff><ProductFormPage onNotify={showToast} /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <Toast toast={toast} onClose={hideToast} />
    </>
  )
}

export default App
