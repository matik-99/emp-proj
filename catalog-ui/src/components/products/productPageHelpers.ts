import { api } from '../../api';
import type { ProductSort, ProductStatus } from '../../types';

export const PRODUCTS_PAGE_SIZE = 25;
export const DEFAULT_PRODUCT_SORT: ProductSort = {
  field: 'updatedAt',
  direction: 'desc',
};

export async function fetchProductsPage(
  productQuery: string,
  page: number,
  sort: ProductSort = DEFAULT_PRODUCT_SORT,
  status?: ProductStatus,
  categoryId?: number,
  attributeId?: number,
  dictionaryValueId?: number,
) {
  const dictionaryFilter =
    attributeId != null && dictionaryValueId != null
      ? { attributeId, dictionaryValueId }
      : {};
  const productsPage = await api.getProducts({
    q: productQuery,
    page,
    size: PRODUCTS_PAGE_SIZE,
    sort,
    status,
    categoryId,
    ...dictionaryFilter,
  });
  const totalPages =
    productsPage.totalPages ?? Math.ceil(productsPage.totalElements / PRODUCTS_PAGE_SIZE);

  if (page > 0 && page >= totalPages) {
    return api.getProducts({
      q: productQuery,
      page: Math.max(totalPages - 1, 0),
      size: PRODUCTS_PAGE_SIZE,
      sort,
      status,
      categoryId,
      ...dictionaryFilter,
    });
  }
  return productsPage;
}
