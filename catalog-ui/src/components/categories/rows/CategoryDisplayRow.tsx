import { Button } from '@headlessui/react';
import type { Category } from '../../../types';
import { CategoryTreeToggle } from './CategoryTreeToggle';

export function CategoryDisplayRow({
  category,
  depth,
  hasChildren,
  expanded,
  onToggle,
  deletingCategoryId,
  onEdit,
  onDelete,
}: {
  category: Category;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
  onToggle: () => void;
  deletingCategoryId: number | null;
  onEdit: () => void;
  onDelete: (category: Category) => Promise<void>;
}) {
  const isBusy = deletingCategoryId !== null;

  return (
    <tr className="categories-table-row">
      <td className="categories-cell categories-cell-id">{category.id}</td>
      <td className="categories-cell categories-cell-name">
        <div className="categories-tree-name" style={{ paddingInlineStart: `${depth * 1.25}rem` }}>
          {hasChildren ? (
            <CategoryTreeToggle
              categoryName={category.name}
              expanded={expanded}
              onToggle={onToggle}
            />
          ) : (
            <span className="categories-tree-toggle-spacer" aria-hidden="true" />
          )}
          {category.name}
        </div>
      </td>
      <td className="categories-cell categories-cell-full-path">{category.fullPath}</td>
      <td className="categories-cell">
        <div className="categories-actions">
          <Button
            type="button"
            onClick={onEdit}
            disabled={isBusy}
            className="categories-action categories-action-edit"
          >
            Edit
          </Button>
          <Button
            type="button"
            onClick={() => void onDelete(category)}
            disabled={isBusy}
            className="categories-action categories-action-delete"
          >
            {deletingCategoryId === category.id ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </td>
    </tr>
  );
}
