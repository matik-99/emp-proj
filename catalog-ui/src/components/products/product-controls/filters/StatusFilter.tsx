import type { ProductStatusFilter } from '../../../../types';

export function StatusFilter({
  statusFilter,
  onStatusChange,
}: {
  statusFilter: ProductStatusFilter;
  onStatusChange: (status: ProductStatusFilter) => void;
}) {
  return (
    <label className="products-filter">
      <span className="products-filter-label">Status</span>
      <select
        className="products-filter-select products-filter-status-select"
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
  );
}
