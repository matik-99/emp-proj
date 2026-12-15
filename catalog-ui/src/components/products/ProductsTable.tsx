import type {
  Page,
  Product,
  ProductSort,
  ProductSortField,
  ProductStatusFilter,
} from '../../types';
import type { Category } from '../../types';
import { ProductSearchBar } from './ProductSearchBar';
import { ProductsFilters } from './ProductsFilters';
import { ProductsPagination } from './ProductsPagination';
import { ProductsTableHeader } from './ProductsTableHeader';
import { ProductTableRow } from './ProductTableRow';

export function ProductsTable({
  productsPage,
  categories,
  onSearch,
  onPageChange,
  sort,
  onSortChange,
  statusFilter,
  onStatusChange,
  categoryIdFilter,
  onCategoryChange,
  onRefresh,
  notify,
  onError,
}: {
  productsPage: Page<Product>;
  categories: Category[];
  onSearch: (query: string) => Promise<void>;
  onPageChange: (page: number) => Promise<void>;
  sort: ProductSort;
  onSortChange: (field: ProductSortField) => void;
  statusFilter: ProductStatusFilter;
  onStatusChange: (status: ProductStatusFilter) => void;
  categoryIdFilter: number | undefined;
  onCategoryChange: (categoryId: number | undefined) => void;
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const products = productsPage.content ?? [];

  return (
    <section className="products-section">
      <div className="products-header">
        <h2 className="products-title">Products ({productsPage.totalElements})</h2>
        <div className="products-controls">
          <ProductSearchBar onSearch={onSearch} />
          <ProductsFilters
            categories={categories}
            categoryIdFilter={categoryIdFilter}
            onCategoryChange={onCategoryChange}
            statusFilter={statusFilter}
            onStatusChange={onStatusChange}
          />
        </div>
      </div>

      <div className="products-table-wrapper">
        <table className="products-table">
          <ProductsTableHeader sort={sort} onSortChange={onSortChange} />
          <tbody className="products-tbody">
            {products.length === 0 ? (
              <tr>
                <td colSpan={8} className="products-empty-cell">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <ProductTableRow
                  key={product.id}
                  product={product}
                  categories={categories}
                  onRefresh={onRefresh}
                  notify={notify}
                  onError={onError}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
      <ProductsPagination productsPage={productsPage} onPageChange={onPageChange} />
    </section>
  );
}
