import { useState, type FormEvent } from 'react';
import { Button, Input, Select } from '@headlessui/react';
import { api } from '../../../api';
import type { Category } from '../../../types';
import { CategoryTreeToggle } from './CategoryTreeToggle';

export function CategoryEditRow({
  category,
  categories,
  depth,
  hasChildren,
  expanded,
  onToggle,
  deletingCategoryId,
  onCancel,
  onCreated,
  notify,
  onError,
}: {
  category: Category;
  categories: Category[];
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
  onToggle: () => void;
  deletingCategoryId: number | null;
  onCancel: () => void;
  onCreated: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [name, setName] = useState(category.name);
  const [parentId, setParentId] = useState(
    category.parentId == null ? '' : String(category.parentId),
  );
  const [saving, setSaving] = useState(false);
  const availableParents = categories.filter(
    (candidate) =>
      candidate.id !== category.id && !candidate.path.split('/').includes(String(category.id)),
  );
  const isBusy = saving || deletingCategoryId !== null;

  const saveCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.updateCategory(category.id, {
        name,
        parentId: parentId ? Number(parentId) : null,
      });
      notify('Category updated!');
      onCancel();
      await onCreated();
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  };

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
          <div className="categories-edit-fields">
            <label className="categories-edit-label" htmlFor={`category-name-${category.id}`}>
              Category name
            </label>
            <Input
              id={`category-name-${category.id}`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              disabled={saving}
              className="categories-edit-control categories-edit-name"
            />
          </div>
        </div>
      </td>
      <td className="categories-cell categories-cell-full-path">
        <div className="categories-edit-fields">
          <div className="categories-current-full-path">
            <span className="categories-edit-label">Current full path</span>
            <span>{category.fullPath}</span>
          </div>
          <label className="categories-edit-label" htmlFor={`category-parent-${category.id}`}>
            Parent category
          </label>
          <Select
            id={`category-parent-${category.id}`}
            value={parentId}
            onChange={(event) => setParentId(event.target.value)}
            disabled={saving}
            className="categories-edit-control categories-edit-parent"
          >
            {category.parentId == null ? <option value="">Root category</option> : null}
            {availableParents.map((parent) => (
              <option key={parent.id} value={parent.id}>
                {parent.fullPath}
              </option>
            ))}
          </Select>
        </div>
      </td>
      <td className="categories-cell">
        <form
          className="categories-actions categories-edit-actions"
          onSubmit={(event) => void saveCategory(event)}
        >
          <Button
            type="submit"
            disabled={isBusy}
            className="categories-action categories-action-save"
          >
            {saving ? 'Saving...' : 'Save'}
          </Button>
          <Button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            className="categories-action categories-action-cancel"
          >
            Cancel
          </Button>
        </form>
      </td>
    </tr>
  );
}
