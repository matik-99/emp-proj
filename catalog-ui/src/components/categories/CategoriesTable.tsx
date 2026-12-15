import { useState } from 'react';
import type { Category } from '../../types';
import { CategoryTreeRows } from './rows/CategoryTreeRows';

export function CategoriesTable({
  categories,
  deletingCategoryId,
  onDelete,
  onCreated,
  notify,
  onError,
}: {
  categories: Category[];
  deletingCategoryId: number | null;
  onDelete: (category: Category) => Promise<void>;
  onCreated: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [expandedCategoryIds, setExpandedCategoryIds] = useState<Set<number>>(() => new Set());
  const categoriesById = new Map(categories.map((category) => [category.id, category]));
  const childrenByParentId = new Map<number | null, Category[]>();

  for (const category of categories) {
    const parentId =
      category.parentId != null && categoriesById.has(category.parentId) ? category.parentId : null;
    const siblings = childrenByParentId.get(parentId) ?? [];
    siblings.push(category);
    childrenByParentId.set(parentId, siblings);
  }

  const expandableCategoryIds = new Set(
    categories
      .filter((category) => (childrenByParentId.get(category.id)?.length ?? 0) > 0)
      .map((category) => category.id),
  );
  const allExpanded = [...expandableCategoryIds].every((id) => expandedCategoryIds.has(id));
  const anyExpanded = [...expandableCategoryIds].some((id) => expandedCategoryIds.has(id));

  const toggleCategory = (categoryId: number) => {
    setExpandedCategoryIds((current) => {
      const next = new Set(current);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  return (
    <section className="categories-section">
      <div className="categories-header">
        <h2 className="categories-title">Categories ({categories.length})</h2>
        <div className="categories-tree-controls">
          <button
            type="button"
            className="categories-action categories-action-edit"
            disabled={expandableCategoryIds.size === 0 || allExpanded}
            onClick={() => setExpandedCategoryIds(expandableCategoryIds)}
          >
            Expand all
          </button>
          <button
            type="button"
            className="categories-action categories-action-edit"
            disabled={!anyExpanded}
            onClick={() => setExpandedCategoryIds(new Set())}
          >
            Collapse all
          </button>
        </div>
      </div>

      <div className="categories-table-wrapper">
        <table className="categories-table">
          <thead className="categories-table-head">
            <tr>
              <th scope="col" className="categories-table-heading">
                ID
              </th>
              <th scope="col" className="categories-table-heading">
                Name
              </th>
              <th scope="col" className="categories-table-heading">
                Full Path
              </th>
              <th scope="col" className="categories-table-heading">
                Actions
              </th>
            </tr>
          </thead>
          {categories.length === 0 ? (
            <tbody className="categories-table-body">
              <tr>
                <td colSpan={4} className="categories-empty-cell">
                  No categories found.
                </td>
              </tr>
            </tbody>
          ) : (
            <CategoryTreeRows
              categories={categories}
              childrenByParentId={childrenByParentId}
              expandedCategoryIds={expandedCategoryIds}
              onToggleCategory={toggleCategory}
              deletingCategoryId={deletingCategoryId}
              onDelete={onDelete}
              onCreated={onCreated}
              notify={notify}
              onError={onError}
            />
          )}
        </table>
      </div>
    </section>
  );
}
