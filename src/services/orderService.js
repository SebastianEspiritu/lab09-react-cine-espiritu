import { apiRequest } from './apiClient.js'
import { adaptOrder, toOrderPayload } from '../lib/adaptOrder.js'

// Orders of the logged-in user (Lab 14). Every request needs the token.
const ORDERS_PATH = '/orders/'

async function list({ signal } = {}) {
  const data = await apiRequest({ method: 'get', url: ORDERS_PATH, signal })
  return data.map(adaptOrder)
}

async function get(orderId, { signal } = {}) {
  return adaptOrder(await apiRequest({ method: 'get', url: `${ORDERS_PATH}${encodeURIComponent(orderId)}/`, signal }))
}

// Sends only product ids and quantities: the server sets prices, total and stock.
async function create(cartLines) {
  return adaptOrder(await apiRequest({ method: 'post', url: ORDERS_PATH, data: toOrderPayload(cartLines) }))
}

const orderService = { list, get, create }

export default orderService
