import type { Category } from '../../../../types';
import { sortCategories } from '../../../categories/categoryHelpers';

export function CategoryFilter({
  categories,
  categoryIdFilter,
  onCategoryChange,
}: {
  categories: Category[];
  categoryIdFilter: number | undefined;
  onCategoryChange: (categoryId: number | undefined) => void;
}) {
  const sortedCategories = sortCategories(categories);

  return (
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
        {sortedCategories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.fullPath}
          </option>
        ))}
      </select>
    </label>
  );
}
