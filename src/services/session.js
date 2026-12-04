// The token the API gave us when logging in. apiClient reads it here to send
// "Authorization: Token <key>"; AuthProvider writes it after login/logout.
let currentToken = null
let unauthorizedHandler = null

export function getToken() {
  return currentToken
}

export function setToken(token) {
  currentToken = token || null
}

// AuthProvider registers what to do when the API rejects our token (401).
export function onUnauthorized(handler) {
  unauthorizedHandler = handler
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null
  }
}

export function notifyUnauthorized() {
  unauthorizedHandler?.()
}
