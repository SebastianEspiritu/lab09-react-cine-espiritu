import orderService from '../services/orderService.js'
import useResource from './useResource.js'

// Orders of the logged-in user (GET /orders/ only returns theirs).
function useMyOrders() {
  const { data, ...request } = useResource(orderService.list)
  return { ...request, orders: data ?? [] }
}

export default useMyOrders
