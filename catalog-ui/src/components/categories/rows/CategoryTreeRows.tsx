import type { Category } from '../../../types';
import { CategoryTableRow, type CategoryTableRowProps } from './CategoryTableRow';

interface CategoryTreeRowsProps extends Omit<
  CategoryTableRowProps,
  'category' | 'depth' | 'hasChildren' | 'expanded' | 'onToggle'
> {
  childrenByParentId: Map<number | null, Category[]>;
  expandedCategoryIds: Set<number>;
  onToggleCategory: (categoryId: number) => void;
}

export function CategoryTreeRows({
  categories,
  childrenByParentId,
  expandedCategoryIds,
  onToggleCategory,
  ...rowProps
}: CategoryTreeRowsProps) {
  const visibleCategories: Array<{
    category: Category;
    depth: number;
    hasChildren: boolean;
  }> = [];
  const visitedCategoryIds = new Set<number>();
  const addVisibleCategories = (parentId: number | null, depth: number) => {
    for (const category of childrenByParentId.get(parentId) ?? []) {
      if (visitedCategoryIds.has(category.id)) continue;
      visitedCategoryIds.add(category.id);

      visibleCategories.push({
        category,
        depth,
        hasChildren: (childrenByParentId.get(category.id)?.length ?? 0) > 0,
      });

      if (expandedCategoryIds.has(category.id)) {
        addVisibleCategories(category.id, depth + 1);
      }
    }
  };
  addVisibleCategories(null, 0);

  return (
    <tbody className="categories-table-body">
      {visibleCategories.map(({ category, depth, hasChildren }) => (
        <CategoryTableRow
          key={category.id}
          {...rowProps}
          category={category}
          categories={categories}
          depth={depth}
          hasChildren={hasChildren}
          expanded={expandedCategoryIds.has(category.id)}
          onToggle={() => onToggleCategory(category.id)}
        />
      ))}
    </tbody>
  );
}
