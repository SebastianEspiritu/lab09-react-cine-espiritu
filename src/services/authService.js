import { apiRequest, clearSessionTokens, getRefreshToken, setSessionTokens } from './apiClient.js'
import { adaptUser } from '../lib/adaptUser.js'

// Login, identity and logout with JWT (Lab 15). The tokens go straight to the
// API client module; callers only receive the user.
async function login({ username, password }) {
  const data = await apiRequest(
    { method: 'post', url: '/auth/token/', data: { username, password } },
    { fieldNames: { username: 'username', password: 'password' } },
  )
  setSessionTokens({ access: data.access, refresh: data.refresh })
  return adaptUser(data.user)
}

async function me({ signal } = {}) {
  return adaptUser(await apiRequest({ method: 'get', url: '/auth/me/', signal }))
}

// Blacklists the refresh token on the server, then forgets both tokens.
async function logout() {
  const refresh = getRefreshToken()
  try {
    if (refresh) await apiRequest({ method: 'post', url: '/auth/logout/', data: { refresh } })
  } finally {
    clearSessionTokens()
  }
}

const authService = { login, me, logout }

export default authService
