import { useState } from 'react';
import type { Category } from '../../../types';
import { CategoryDisplayRow } from './CategoryDisplayRow';
import { CategoryEditRow } from './CategoryEditRow';

export interface CategoryTableRowProps {
  category: Category;
  categories: Category[];
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
  onToggle: () => void;
  deletingCategoryId: number | null;
  onDelete: (category: Category) => Promise<void>;
  onCreated: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}

export function CategoryTableRow({
  category,
  categories,
  depth,
  hasChildren,
  expanded,
  onToggle,
  deletingCategoryId,
  onDelete,
  onCreated,
  notify,
  onError,
}: CategoryTableRowProps) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <CategoryEditRow
        category={category}
        categories={categories}
        depth={depth}
        hasChildren={hasChildren}
        expanded={expanded}
        onToggle={onToggle}
        deletingCategoryId={deletingCategoryId}
        onCancel={() => setEditing(false)}
        onCreated={onCreated}
        notify={notify}
        onError={onError}
      />
    );
  }

  return (
    <CategoryDisplayRow
      category={category}
      depth={depth}
      hasChildren={hasChildren}
      expanded={expanded}
      onToggle={onToggle}
      deletingCategoryId={deletingCategoryId}
      onEdit={() => setEditing(true)}
      onDelete={onDelete}
    />
  );
}
