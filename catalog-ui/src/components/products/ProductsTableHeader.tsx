import type { ProductSort, ProductSortField } from '../../types';

export function ProductsTableHeader({
  sort,
  onSortChange,
}: {
  sort: ProductSort;
  onSortChange: (field: ProductSortField) => void;
}) {
  return (
    <thead className="products-thead">
      <tr>
        <th scope="col" className="products-th">
          ID
        </th>
        <th scope="col" className="products-th">
          EAN
        </th>
        <th
          scope="col"
          className="products-th"
          aria-sort={sort.field === 'name' ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
        >
          <button
            type="button"
            className="products-sort-button"
            onClick={() => onSortChange('name')}
          >
            Name
            {sort.field === 'name' ? (
              <span aria-hidden="true">{sort.direction === 'asc' ? '↑' : '↓'}</span>
            ) : null}
          </button>
        </th>
        <th scope="col" className="products-th">
          Category
        </th>
        <th scope="col" className="products-th">
          Status
        </th>
        <th
          scope="col"
          className="products-th"
          aria-sort={sort.field === 'updatedAt' ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
        >
          <button
            type="button"
            className="products-sort-button"
            onClick={() => onSortChange('updatedAt')}
          >
            Last updated
            {sort.field === 'updatedAt' ? (
              <span aria-hidden="true">{sort.direction === 'asc' ? '↑' : '↓'}</span>
            ) : null}
          </button>
        </th>
        <th scope="col" className="products-th">
          Attributes
        </th>
        <th scope="col" className="products-th">
          Completeness
        </th>
        <th scope="col" className="products-th">
          Actions
        </th>
      </tr>
    </thead>
  );
}
