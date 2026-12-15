import type { Category, ProductStatusFilter } from '../../../../types';
import { CategoryFilter } from './CategoryFilter';
import { DictionaryAttributeFilter } from './DictionaryAttributeFilter';
import { DictionaryValueFilter } from './DictionaryValueFilter';
import { StatusFilter } from './StatusFilter';

export function ProductsFilters({
  categories,
  categoryIdFilter,
  onCategoryChange,
  dictionaryAttributeIdFilter,
  onDictionaryAttributeChange,
  dictionaryValueIdFilter,
  onDictionaryValueChange,
  statusFilter,
  onStatusChange,
  onError,
}: {
  categories: Category[];
  categoryIdFilter: number | undefined;
  onCategoryChange: (categoryId: number | undefined) => void;
  dictionaryAttributeIdFilter: number | undefined;
  onDictionaryAttributeChange: (attributeId: number | undefined) => void;
  dictionaryValueIdFilter: number | undefined;
  onDictionaryValueChange: (dictionaryValueId: number | undefined) => void;
  statusFilter: ProductStatusFilter;
  onStatusChange: (status: ProductStatusFilter) => void;
  onError: (error: unknown) => void;
}) {
  return (
    <>
      <CategoryFilter
        categories={categories}
        categoryIdFilter={categoryIdFilter}
        onCategoryChange={onCategoryChange}
      />
      <StatusFilter statusFilter={statusFilter} onStatusChange={onStatusChange} />
      <DictionaryAttributeFilter
        dictionaryAttributeIdFilter={dictionaryAttributeIdFilter}
        onDictionaryAttributeChange={onDictionaryAttributeChange}
        onError={onError}
      />
      {dictionaryAttributeIdFilter !== undefined ? (
        <DictionaryValueFilter
          dictionaryAttributeIdFilter={dictionaryAttributeIdFilter}
          dictionaryValueIdFilter={dictionaryValueIdFilter}
          onDictionaryValueChange={onDictionaryValueChange}
          onError={onError}
        />
      ) : null}
    </>
  );
}
