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
  createCategory: (body) =>
    request('/categories', { method: 'POST', body: JSON.stringify(body) }),

  // Attributes & Dictionary
  getAttributes: () => request('/attributes'),
  createAttribute: (body) =>
    request('/attributes', { method: 'POST', body: JSON.stringify(body) }),
  assignAttributeToCategory: (categoryId, attributeId) =>
    request(`/categories/${categoryId}/attributes/${attributeId}`, {
      method: 'POST',
    }),
  getCategoryEffectiveAttributes: (categoryId) =>
    request(`/categories/${categoryId}/attributes`),
  getDictionaryValues: (attributeId, q = '') =>
    request(`/attributes/${attributeId}/dictionary?q=${encodeURIComponent(q)}&size=50`),
  addDictionaryValue: (attributeId, value) =>
    request(`/attributes/${attributeId}/dictionary`, {
      method: 'POST',
      body: JSON.stringify({ value }),
    }),

  // Products
  getProducts: ({ categoryId, status, q } = {}) => {
    const params = new URLSearchParams();
    if (categoryId) params.set('categoryId', categoryId);
    if (status) params.set('status', status);
    if (q) params.set('q', q);
    return request(`/products?${params.toString()}`);
  },
  createProduct: (body) =>
    request('/products', { method: 'POST', body: JSON.stringify(body) }),
};