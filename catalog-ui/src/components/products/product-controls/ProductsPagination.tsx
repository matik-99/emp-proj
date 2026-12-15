import type { Page, Product } from '../../../types';
import { PRODUCTS_PAGE_SIZE } from '../productPageHelpers';

export function ProductsPagination({
  productsPage,
  onPageChange,
}: {
  productsPage: Page<Product>;
  onPageChange: (page: number) => Promise<void>;
}) {
  const pageNumber = productsPage.number ?? 0;
  const pageSize = productsPage.size ?? PRODUCTS_PAGE_SIZE;
  const totalPages = productsPage.totalPages ?? Math.ceil(productsPage.totalElements / pageSize);
  const firstProduct = productsPage.totalElements === 0 ? 0 : pageNumber * pageSize + 1;
  const lastProduct = Math.min((pageNumber + 1) * pageSize, productsPage.totalElements);

  return (
    <nav className="products-pagination" aria-label="Product pagination">
      <p className="products-pagination-summary">
        Showing {firstProduct}–{lastProduct} of {productsPage.totalElements} products
      </p>
      <div className="products-pagination-controls">
        <button
          className="products-pagination-button"
          type="button"
          disabled={pageNumber === 0}
          onClick={() => void onPageChange(pageNumber - 1)}
        >
          Previous
        </button>
        <span>
          Page {totalPages === 0 ? 0 : pageNumber + 1} of {totalPages}
        </span>
        <button
          className="products-pagination-button"
          type="button"
          disabled={pageNumber + 1 >= totalPages}
          onClick={() => void onPageChange(pageNumber + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  );
}
