import type { Page, Product } from '../../types';
import type { Category } from '../../types';
import { ProductSearchBar } from './ProductSearchBar';
import { ProductsPagination } from './ProductsPagination';
import { ProductTableRow } from './ProductTableRow';

export function ProductsTable({
  productsPage,
  categories,
  onSearch,
  onPageChange,
  onRefresh,
  notify,
  onError,
}: {
  productsPage: Page<Product>;
  categories: Category[];
  onSearch: (query: string) => Promise<void>;
  onPageChange: (page: number) => Promise<void>;
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const products = productsPage.content ?? [];

  return (
    <section className="products-section">
      <div className="products-header">
        <h2 className="products-title">Products ({productsPage.totalElements})</h2>
        <ProductSearchBar onSearch={onSearch} />
      </div>

      <div className="products-table-wrapper">
        <table className="products-table">
          <thead className="products-thead">
            <tr>
              <th scope="col" className="products-th">
                ID
              </th>
              <th scope="col" className="products-th">
                EAN
              </th>
              <th scope="col" className="products-th">
                Name
              </th>
              <th scope="col" className="products-th">
                Category
              </th>
              <th scope="col" className="products-th">
                Status
              </th>
              <th scope="col" className="products-th">
                Last updated
              </th>
              <th scope="col" className="products-th">
                Attributes
              </th>
              <th scope="col" className="products-th">
                Actions
              </th>
            </tr>
          </thead>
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
