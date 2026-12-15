import type { Category, ProductStatusFilter } from '../../../types';

export function ProductsFilters({
  categories,
  categoryIdFilter,
  onCategoryChange,
  statusFilter,
  onStatusChange,
}: {
  categories: Category[];
  categoryIdFilter: number | undefined;
  onCategoryChange: (categoryId: number | undefined) => void;
  statusFilter: ProductStatusFilter;
  onStatusChange: (status: ProductStatusFilter) => void;
}) {
  return (
    <>
      <label className="products-filter">
        <span className="products-filter-label">Category</span>
        <select
          className="products-filter-select"
          value={categoryIdFilter ?? ''}
          onChange={(event) => {
            const { value } = event.target;
            if (value === '') {
              onCategoryChange(undefined);
              return;
            }
            const categoryId = Number(value);
            if (Number.isSafeInteger(categoryId) && categoryId > 0) {
              onCategoryChange(categoryId);
            }
          }}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.fullPath}
            </option>
          ))}
        </select>
      </label>
      <label className="products-filter">
        <span className="products-filter-label">Status</span>
        <select
          className="products-filter-select"
          value={statusFilter}
          onChange={(event) => {
            const { value } = event.target;
            if (value === '' || value === 'DRAFT' || value === 'ACTIVE') {
              onStatusChange(value);
            }
          }}
        >
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="ACTIVE">Active</option>
        </select>
      </label>
    </>
  );
}
