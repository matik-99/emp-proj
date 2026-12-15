import type {
  Attribute,
  Category,
  DictionaryValue,
  Page,
  Product,
  ProductAttributeInput,
  ProductCreateInput,
  ProductSort,
  ProductStatus,
  ProductUpdateInput,
} from './types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }

  if (res.status === 204) return null as T;
  return (await res.json()) as T;
}

export const api = {
  getCategories: () => request<Category[]>('/categories'),
  getCategory: (categoryId: number) => request<Category>(`/categories/${categoryId}`),
  createCategory: (body: { name: string; parentId: number | null }) =>
    request<Category>('/categories', { method: 'POST', body: JSON.stringify(body) }),
  updateCategory: (categoryId: number, body: { name: string; parentId: number | null }) =>
    request<Category>(`/categories/${categoryId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteCategory: (categoryId: number) =>
    request<null>(`/categories/${categoryId}`, { method: 'DELETE' }),
  getAttributes: () => request<Attribute[]>('/attributes'),
  createAttribute: (body: Omit<Attribute, 'id'>) =>
    request<Attribute>('/attributes', { method: 'POST', body: JSON.stringify(body) }),
  updateAttribute: (attributeId: number, body: Omit<Attribute, 'id'>) =>
    request<Attribute>(`/attributes/${attributeId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteAttribute: (attributeId: number) =>
    request<null>(`/attributes/${attributeId}`, { method: 'DELETE' }),
  assignAttributeToCategory: (categoryId: number, attributeId: number) =>
    request<null>(`/categories/${categoryId}/attributes/${attributeId}`, { method: 'POST' }),
  getCategoryEffectiveAttributes: (categoryId: string) =>
    request<Attribute[]>(`/categories/${categoryId}/attributes`),
  getDictionaryValues: (attributeId: number | string, q = '') =>
    request<Page<DictionaryValue>>(
      `/attributes/${attributeId}/dictionary?query=${encodeURIComponent(q)}&size=50`,
    ),
  addDictionaryValue: (attributeId: number, value: string) =>
    request<DictionaryValue>(`/attributes/${attributeId}/dictionary`, {
      method: 'POST',
      body: JSON.stringify({ value }),
    }),
  updateDictionaryValue: (attributeId: number, dictionaryValueId: number, value: string) =>
    request<DictionaryValue>(`/attributes/${attributeId}/dictionary/${dictionaryValueId}`, {
      method: 'PUT',
      body: JSON.stringify({ value }),
    }),
  deleteDictionaryValue: (attributeId: number, dictionaryValueId: number) =>
    request<null>(`/attributes/${attributeId}/dictionary/${dictionaryValueId}`, {
      method: 'DELETE',
    }),
  getProducts: ({
    categoryId,
    status,
    attributeId,
    dictionaryValueId,
    q,
    page,
    size,
    sort,
  }: {
    categoryId?: number;
    status?: ProductStatus;
    attributeId?: number;
    dictionaryValueId?: number;
    q?: string;
    page?: number;
    size?: number;
    sort?: ProductSort;
  } = {}) => {
    const params = new URLSearchParams();
    if (categoryId != null) params.set('categoryId', String(categoryId));
    if (status) params.set('status', status);
    if (attributeId != null) params.set('attributeId', String(attributeId));
    if (dictionaryValueId != null) {
      params.set('dictionaryValueId', String(dictionaryValueId));
    }
    if (q) params.set('query', q);
    if (page != null) params.set('page', String(page));
    if (size != null) params.set('size', String(size));
    if (sort) params.set('sort', `${sort.field},${sort.direction}`);
    const query = params.toString();
    return request<Page<Product>>(`/products${query ? `?${query}` : ''}`);
  },
  getProduct: (productId: number) => request<Product>(`/products/${productId}`),
  createProduct: (body: ProductCreateInput) =>
    request<Product>('/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (productId: number, body: ProductUpdateInput) =>
    request<Product>(`/products/${productId}`, { method: 'PATCH', body: JSON.stringify(body) }),
  updateProductAttributes: (productId: number, attributes: ProductAttributeInput[]) =>
    request<Product>(`/products/${productId}/atributes`, {
      method: 'PUT',
      body: JSON.stringify(attributes),
    }),
  deleteProduct: (productId: number) =>
    request<null>(`/products/${productId}`, { method: 'DELETE' }),
};
