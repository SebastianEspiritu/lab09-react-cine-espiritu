import { apiRequest } from './apiClient.js'
import { adaptUser } from '../lib/adaptUser.js'

// Login, identity and logout (Lab 14). The token goes in session.js; this
// service only talks to the API.
async function login({ username, password }) {
  const data = await apiRequest(
    { method: 'post', url: '/auth/login/', data: { username, password } },
    { fieldNames: { username: 'username', password: 'password' } },
  )
  return { token: data.token, user: adaptUser(data.user) }
}

async function me({ signal } = {}) {
  return adaptUser(await apiRequest({ method: 'get', url: '/auth/me/', signal }))
}

async function logout() {
  await apiRequest({ method: 'post', url: '/auth/logout/' })
}

const authService = { login, me, logout }

export default authService
