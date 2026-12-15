import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api';
import type {
  Attribute,
  Page,
  Product,
  ProductSort,
  ProductSortField,
  ProductStatusFilter,
} from '../../types';
import type { Category } from '../../types';
import { ProductSearchBar } from './product-controls/ProductSearchBar';
import { ProductsFilters } from './product-controls/filters/ProductsFilters';
import { ProductsPagination } from './product-controls/ProductsPagination';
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
  dictionaryAttributeIdFilter,
  onDictionaryAttributeChange,
  dictionaryValueIdFilter,
  onDictionaryValueChange,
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
  dictionaryAttributeIdFilter: number | undefined;
  onDictionaryAttributeChange: (attributeId: number | undefined) => void;
  dictionaryValueIdFilter: number | undefined;
  onDictionaryValueChange: (dictionaryValueId: number | undefined) => void;
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const products = useMemo(() => productsPage.content ?? [], [productsPage.content]);
  const categoryIds = useMemo(
    () => [...new Set(products.map((product) => product.categoryId))],
    [products],
  );
  const [requiredAttributesByCategory, setRequiredAttributesByCategory] = useState<
    Record<number, Attribute[] | null>
  >({});

  useEffect(() => {
    let active = true;

    void Promise.all(
      categoryIds.map(async (categoryId) => {
        try {
          const attributes = await api.getCategoryEffectiveAttributes(String(categoryId));
          return [categoryId, attributes.filter((attribute) => attribute.required)] as const;
        } catch (error) {
          if (active) onError(error);
          return [categoryId, null] as const;
        }
      }),
    ).then((entries) => {
      if (active) setRequiredAttributesByCategory(Object.fromEntries(entries));
    });

    return () => {
      active = false;
    };
  }, [categoryIds, onError]);

  return (
    <section className="products-section">
      <div className="products-header">
        <h2 className="products-title">Products ({productsPage.totalElements})</h2>
        <div className="products-controls">
          <ProductSearchBar onSearch={onSearch} />
          <div className="products-filters-row">
            <ProductsFilters
              categories={categories}
              categoryIdFilter={categoryIdFilter}
              onCategoryChange={onCategoryChange}
              dictionaryAttributeIdFilter={dictionaryAttributeIdFilter}
              onDictionaryAttributeChange={onDictionaryAttributeChange}
              dictionaryValueIdFilter={dictionaryValueIdFilter}
              onDictionaryValueChange={onDictionaryValueChange}
              statusFilter={statusFilter}
              onStatusChange={onStatusChange}
              onError={onError}
            />
          </div>
        </div>
      </div>

      <div className="products-table-wrapper">
        <table className="products-table">
          <ProductsTableHeader sort={sort} onSortChange={onSortChange} />
          <tbody className="products-tbody">
            {products.length === 0 ? (
              <tr>
                <td colSpan={9} className="products-empty-cell">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <ProductTableRow
                  key={product.id}
                  product={product}
                  categories={categories}
                  requiredAttributes={requiredAttributesByCategory[product.categoryId]}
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
