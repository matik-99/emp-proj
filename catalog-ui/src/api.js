const BASE_URL = 'http://localhost:8080/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Categories
  getCategories: () => request('/categories'),
  getCategory: (categoryId) => request(`/categories/${categoryId}`),
  createCategory: (body) =>
    request('/categories', { method: 'POST', body: JSON.stringify(body) }),
  deleteCategory: (categoryId) =>
    request(`/categories/${categoryId}`, { method: 'DELETE' }),

  // Attributes & Dictionary
  getAttributes: () => request('/attributes'),
  createAttribute: (body) =>
    request('/attributes', { method: 'POST', body: JSON.stringify(body) }),
  deleteAttribute: (attributeId) =>
    request(`/attributes/${attributeId}`, { method: 'DELETE' }),
  assignAttributeToCategory: (categoryId, attributeId) =>
    request(`/categories/${categoryId}/attributes/${attributeId}`, {
      method: 'POST',
    }),
  getCategoryEffectiveAttributes: (categoryId) =>
    request(`/categories/${categoryId}/attributes`),
  getDictionaryValues: (attributeId, q = '') =>
    request(`/attributes/${attributeId}/dictionary?query=${encodeURIComponent(q)}&size=50`),
  addDictionaryValue: (attributeId, value) =>
    request(`/attributes/${attributeId}/dictionary`, {
      method: 'POST',
      body: JSON.stringify({ value }),
    }),

  // Products
  getProducts: ({ categoryId, status, q } = {}) => {
    const params = new URLSearchParams();
    if (categoryId != null) params.set('categoryId', categoryId);
    if (status) params.set('status', status);
    if (q) params.set('query', q);
    const query = params.toString();
    return request(`/products${query ? `?${query}` : ''}`);
  },
  getProduct: (productId) => request(`/products/${productId}`),
  createProduct: (body) =>
    request('/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (productId, body) =>
    request(`/products/${productId}`, { method: 'PATCH', body: JSON.stringify(body) }),
  updateProductAttributes: (productId, attributes) =>
    request(`/products/${productId}/atributes`, {
      method: 'PUT',
      body: JSON.stringify(attributes),
    }),
  deleteProduct: (productId) =>
    request(`/products/${productId}`, { method: 'DELETE' }),
};