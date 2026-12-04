import { useCallback, useEffect, useMemo, useState } from 'react'
import authService from '../services/authService.js'
import { onUnauthorized, setToken } from '../services/session.js'
import { readStored, writeStored } from '../lib/storage.js'
import AuthContext from './AuthContext.js'

export const SESSION_STORAGE_KEY = 'cinema-espiritu:session'

function readSession() {
  const stored = readStored(SESSION_STORAGE_KEY, null)
  const session = stored?.token && stored?.user ? stored : null
  setToken(session?.token) // the very first request already carries it
  return session
}

// Keeps the identity returned by the login in React state (so every screen
// knows who is inside) and in the browser (so a reload keeps the session).
// The identity is never asked again on every screen: the login answer is enough,
// and an expired token is detected by the first 401.
function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)
  const [expired, setExpired] = useState(false)

  const saveSession = useCallback((nextSession) => {
    setToken(nextSession?.token)
    writeStored(SESSION_STORAGE_KEY, nextSession)
    setSession(nextSession)
  }, [])

  const login = useCallback(async (credentials) => {
    const result = await authService.login(credentials)
    setExpired(false)
    saveSession(result)
    return result.user
  }, [saveSession])

  const logout = useCallback(async () => {
    try {
      await authService.logout() // deletes the token on the server
    } catch {
      // Even if the server can't be reached, the browser forgets the session.
    }
    saveSession(null)
  }, [saveSession])

  // The API rejected our token: close the session and tell the login page why.
  useEffect(() => onUnauthorized(() => {
    saveSession(null)
    setExpired(true)
  }), [saveSession])

  // Logging in or out in another tab updates this one too.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key !== SESSION_STORAGE_KEY) return
      const next = readSession()
      setSession(next)
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const value = useMemo(() => ({
    user: session?.user ?? null,
    isAuthenticated: Boolean(session),
    sessionExpired: expired,
    login,
    logout,
  }), [session, expired, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
