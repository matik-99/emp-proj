import { api } from '../../api';

export const PRODUCTS_PAGE_SIZE = 25;

export async function fetchProductsPage(productQuery: string, page: number) {
  const productsPage = await api.getProducts({
    q: productQuery,
    page,
    size: PRODUCTS_PAGE_SIZE,
  });
  const totalPages =
    productsPage.totalPages ?? Math.ceil(productsPage.totalElements / PRODUCTS_PAGE_SIZE);

  if (page > 0 && page >= totalPages) {
    return api.getProducts({
      q: productQuery,
      page: Math.max(totalPages - 1, 0),
      size: PRODUCTS_PAGE_SIZE,
    });
  }
  return productsPage;
}
