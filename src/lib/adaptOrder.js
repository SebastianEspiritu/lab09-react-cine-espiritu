export function adaptOrder(raw) {
  return {
    id: String(raw.id),
    createdAt: raw.created_at,
    status: raw.status,
    statusLabel: raw.status_label,
    total: Number(raw.total),
    itemCount: raw.item_count,
    items: (raw.items ?? []).map((item) => ({
      id: String(item.id),
      productId: String(item.product.id),
      name: item.product.name,
      imageUrl: item.product.image || null,
      quantity: item.quantity,
      unitPrice: Number(item.unit_price),
      subtotal: Number(item.subtotal),
    })),
  }
}

export function toOrderPayload(cartLines) {
  return {
    items: cartLines.map((line) => ({ product_id: Number(line.productId), quantity: line.quantity })),
  }
}
