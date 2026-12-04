import axios from 'axios'

// The API base URL lives here and nowhere else. Change it with VITE_API_URL.
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api').replace(/\/+$/, '')

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // image uploads can take a moment
  headers: { Accept: 'application/json' },
})

// ---------------------------------------------------------------------------
// Lab 15: JWT. The tokens live HERE and nowhere else: no component, hook or
// context reads them, and they are never written to the console.
//  - access token: only in memory (lost on reload; lives 5 minutes).
//  - refresh token: in localStorage, so a reload can ask for a new access
//    token. (Pending improvement: an httpOnly cookie, out of reach of scripts.)
// ---------------------------------------------------------------------------
const REFRESH_STORAGE_KEY = 'cinema-espiritu:refresh'
const AUTH_PATHS = ['/auth/token/', '/auth/token/refresh/']

let accessToken = null
let refreshPromise = null
let sessionExpiredHandler = null

function readRefreshToken() {
  try {
    return localStorage.getItem(REFRESH_STORAGE_KEY)
  } catch {
    return null
  }
}

function writeRefreshToken(token) {
  try {
    if (token) localStorage.setItem(REFRESH_STORAGE_KEY, token)
    else localStorage.removeItem(REFRESH_STORAGE_KEY)
  } catch {
    // Without storage the session lasts until the page is reloaded.
  }
}

// Called by authService after a successful login.
export function setSessionTokens({ access, refresh }) {
  accessToken = access
  writeRefreshToken(refresh)
}

export function clearSessionTokens() {
  accessToken = null
  writeRefreshToken(null)
}

export function getRefreshToken() {
  return readRefreshToken()
}

export function hasSession() {
  return Boolean(accessToken || readRefreshToken())
}

// AuthProvider registers what to do when the session can't be renewed.
export function onSessionExpired(handler) {
  sessionExpiredHandler = handler
  return () => {
    if (sessionExpiredHandler === handler) sessionExpiredHandler = null
  }
}

// One refresh at a time: if three requests get 401 together, they all wait
// for the same POST /auth/token/refresh/. The refresh token is read from
// storage each time, so tabs share the latest one (it rotates on every use).
function refreshAccessToken() {
  if (!refreshPromise) {
    const refresh = readRefreshToken()
    refreshPromise = (refresh
      ? axios.post(`${API_BASE_URL}/auth/token/refresh/`, { refresh }, { timeout: 15000 })
      : Promise.reject(new Error('No refresh token')))
      .then(({ data }) => {
        setSessionTokens({ access: data.access, refresh: data.refresh ?? refresh })
        return data.access
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

// Every request carries "Authorization: Bearer <access>" when there is one.
// Components never add it themselves.
apiClient.interceptors.request.use((config) => {
  if (accessToken && !AUTH_PATHS.includes(config.url)) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

// Expiration: on 401, try ONE refresh and repeat the request. If the refresh
// is not valid either, close the session (AuthProvider sends the user to the
// login screen).
apiClient.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error
  const isAuthCall = AUTH_PATHS.includes(config?.url)

  if (response?.status !== 401 || !config || config._retried || isAuthCall) {
    return Promise.reject(error)
  }

  if (!readRefreshToken()) {
    // A request with an old access token but no way to renew it.
    if (config.headers?.Authorization) {
      clearSessionTokens()
      sessionExpiredHandler?.()
    }
    return Promise.reject(error)
  }

  try {
    const newAccess = await refreshAccessToken()
    config._retried = true
    config.headers.Authorization = `Bearer ${newAccess}`
    return apiClient.request(config)
  } catch {
    clearSessionTokens()
    sessionExpiredHandler?.()
    return Promise.reject(error)
  }
})

// Error the components receive: a readable message, the HTTP status (if any)
// and the validation messages the API sent for each field.
export class ApiError extends Error {
  constructor(message, { status = null, fieldErrors = {}, cause } = {}) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
    // The body the API answered with (for example the `unavailable` list of a 409).
    this.data = cause?.response?.data ?? null
  }
}

function toMessages(value) {
  if (Array.isArray(value)) return value.map(String).join(' ')
  if (value && typeof value === 'object') return Object.values(value).map(toMessages).join(' ')
  return String(value)
}

// Turns any Axios failure into an ApiError. `fieldNames` translates the API
// field names (snake_case) into the names the form uses.
export function toApiError(error, fieldNames = {}) {
  if (error instanceof ApiError) return error

  const { response } = error

  if (!response) {
    if (error.code === 'ECONNABORTED') {
      return new ApiError(`The API at ${API_BASE_URL} took too long to answer.`, { cause: error })
    }
    // The browser hides the reason: the server may be down or CORS blocked the answer.
    return new ApiError(
      `Can't reach the API at ${API_BASE_URL}. Check that the Django server is running and that it allows this origin (${window.location.origin}) through CORS.`,
      { cause: error },
    )
  }

  const { status, data } = response

  if (status === 400 && data && typeof data === 'object') {
    const fieldErrors = {}
    const general = []
    for (const [apiField, messages] of Object.entries(data)) {
      if (apiField === 'non_field_errors' || apiField === 'detail') {
        general.push(toMessages(messages))
      } else {
        fieldErrors[fieldNames[apiField] ?? apiField] = toMessages(messages)
      }
    }
    const message = general.length > 0
      ? general.join(' ')
      : 'The API rejected the data (400 Bad Request). Check the highlighted fields.'
    return new ApiError(message, { status, fieldErrors, cause: error })
  }

  if (status === 429) {
    return new ApiError('Too many attempts. Wait a minute and try again (429).', { status, cause: error })
  }

  if (data && typeof data === 'object' && typeof data.detail === 'string' && status !== 404) {
    return new ApiError(`${data.detail} (${status})`, { status, cause: error })
  }

  if (status === 404) {
    return new ApiError('The API could not find that record (404). It may have been deleted already.', { status, cause: error })
  }

  if (status >= 500) {
    return new ApiError(`The API failed while answering (${status}). Check the Django console.`, { status, cause: error })
  }

  return new ApiError(`The API answered with an unexpected status (${status}).`, { status, cause: error })
}

// The only door to the API used by the services: runs the request, returns
// the body and turns any failure into an ApiError. Aborted requests are
// re-thrown untouched so the caller can ignore them.
export async function apiRequest(config, { fieldNames } = {}) {
  try {
    const { data } = await apiClient.request(config)
    return data
  } catch (error) {
    if (axios.isCancel(error)) throw error
    throw toApiError(error, fieldNames)
  }
}

export default apiClient
