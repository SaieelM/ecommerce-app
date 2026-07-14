// Each microservice is reached at its own base URL.
// In docker-compose these map to published host ports.
const BROWSE_URL = process.env.REACT_APP_BROWSE_URL || 'http://localhost:4001';
const CATALOG_URL = process.env.REACT_APP_CATALOG_URL || 'http://localhost:4002';
const CART_URL = process.env.REACT_APP_CART_URL || 'http://localhost:4003';
const PAYMENT_URL = process.env.REACT_APP_PAYMENT_URL || 'http://localhost:4004';

async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const browseApi = {
  getCategories: () => fetch(`${BROWSE_URL}/api/browse/categories`).then(handle),
  getProducts: ({ search = '', category = '', sort = '' } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (sort) params.set('sort', sort);
    return fetch(`${BROWSE_URL}/api/browse/products?${params.toString()}`).then(handle);
  }
};

export const catalogApi = {
  getProduct: (id) => fetch(`${CATALOG_URL}/api/catalog/products/${id}`).then(handle),
  getRelated: (id) => fetch(`${CATALOG_URL}/api/catalog/products/${id}/related`).then(handle)
};

export const cartApi = {
  createCart: () => fetch(`${CART_URL}/api/cart`, { method: 'POST' }).then(handle),
  getCart: (cartId) => fetch(`${CART_URL}/api/cart/${cartId}`).then(handle),
  addItem: (cartId, productId, quantity = 1) =>
    fetch(`${CART_URL}/api/cart/${cartId}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity })
    }).then(handle),
  setQuantity: (cartId, productId, quantity) =>
    fetch(`${CART_URL}/api/cart/${cartId}/items/${productId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity })
    }).then(handle),
  removeItem: (cartId, productId) =>
    fetch(`${CART_URL}/api/cart/${cartId}/items/${productId}`, { method: 'DELETE' }).then(handle)
};

export const paymentApi = {
  checkout: (payload) =>
    fetch(`${PAYMENT_URL}/api/payment/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(handle),
  getOrder: (orderId) => fetch(`${PAYMENT_URL}/api/payment/orders/${orderId}`).then(handle)
};

export function getOrCreateCartId(cartId) {
  let id = localStorage.getItem('cartId');
  if (!id) return null;
  return id;
}
