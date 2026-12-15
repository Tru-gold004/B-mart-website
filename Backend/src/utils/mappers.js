export function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    phone: row.phone || '',
    address: row.address || '',
    state: row.state || '',
  };
}

export function mapShop(row) {
  if (!row) return null;
  return {
    sellerId: row.seller_id,
    shopName: row.shop_name,
    description: row.description || '',
    category: row.category,
    state: row.state,
    verified: Boolean(row.verified),
  };
}

export function mapProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    sellerId: row.seller_id,
    name: row.name,
    category: row.category,
    description: row.description || '',
    price: Number(row.price),
    stock: Number(row.stock),
    available: Boolean(row.available),
    image: row.image || null,
  };
}

export function mapReview(row) {
  if (!row) return null;
  return {
    id: row.id,
    productId: row.product_id,
    buyerId: row.buyer_id,
    buyerName: row.buyer_name || undefined,
    rating: Number(row.rating),
    comment: row.comment,
  };
}
