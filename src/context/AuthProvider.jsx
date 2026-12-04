import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import authService from '../services/authService.js'
import { hasSession, onSessionExpired } from '../services/apiClient.js'
import { readStored, writeStored } from '../lib/storage.js'
import AuthContext from './AuthContext.js'

// Only the identity (name, username, is_staff) is kept here: it is not a secret.
// The tokens stay inside services/apiClient.js.
export const USER_STORAGE_KEY = 'cinema-espiritu:user'
const LEGACY_SESSION_KEY = 'cinema-espiritu:session' // Lab 14 kept the token here

function readUser() {
  writeStored(LEGACY_SESSION_KEY, null) // remove the old token if it is still there
  const user = readStored(USER_STORAGE_KEY, null)
  // Without a refresh token the stored identity is useless.
  return user?.username && hasSession() ? user : null
}

// Keeps who is logged in (React state + browser) so every screen knows it
// without asking the API again. When the API client can't renew the session
// (refresh expired or blacklisted), it closes it and sends the user to log in.
function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser)
  const [expired, setExpired] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const saveUser = useCallback((nextUser) => {
    writeStored(USER_STORAGE_KEY, nextUser)
    setUser(nextUser)
  }, [])

  const login = useCallback(async (credentials) => {
    const loggedUser = await authService.login(credentials)
    setExpired(false)
    saveUser(loggedUser)
    return loggedUser
  }, [saveUser])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch {
      // The browser forgets the session even if the server can't be reached.
    }
    saveUser(null)
  }, [saveUser])

  // Session expired → forget the user and go to the login screen, coming back later.
  const currentPath = `${location.pathname}${location.search}`
  useEffect(() => onSessionExpired(() => {
    saveUser(null)
    setExpired(true)
    navigate('/login', { replace: true, state: { from: currentPath } })
  }), [saveUser, navigate, currentPath])

  // Logging in or out in another tab updates this one too.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === USER_STORAGE_KEY || event.key === 'cinema-espiritu:refresh') setUser(readUser())
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    sessionExpired: expired,
    login,
    logout,
  }), [user, expired, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
