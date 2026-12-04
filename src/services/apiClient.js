import axios from 'axios'
import { getToken, notifyUnauthorized } from './session.js'

// The API base URL lives here and nowhere else. Change it with VITE_API_URL.
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api').replace(/\/+$/, '')

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // image uploads can take a moment
  headers: { Accept: 'application/json' },
})

// Lab 14: requests that need identity carry the token. The public catalog
// ignores the header, so it is simply added whenever there is a session.
apiClient.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Token ${token}`
  return config
})

// A 401 to a request that carried our token means the token is no longer
// valid (logged out elsewhere, deleted in the admin): close the session.
apiClient.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && error.config?.headers?.Authorization) notifyUnauthorized()
  return Promise.reject(error)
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
