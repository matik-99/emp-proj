import { useState, type FormEvent } from 'react';
import { Button, Input, Select } from '@headlessui/react';
import { api } from '../../api';
import type { Category } from '../../types';

export function CategoryTableRow({
  category,
  categories,
  deletingCategoryId,
  onDelete,
  onCreated,
  notify,
  onError,
}: {
  category: Category;
  categories: Category[];
  deletingCategoryId: number | null;
  onDelete: (category: Category) => Promise<void>;
  onCreated: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const [parentId, setParentId] = useState(category.parentId == null ? '' : String(category.parentId));
  const [saving, setSaving] = useState(false);
  const availableParents = categories.filter(
    (candidate) =>
      candidate.id !== category.id
      && !candidate.path.split('/').includes(String(category.id)),
  );

  const startEditing = () => {
    setName(category.name);
    setParentId(category.parentId == null ? '' : String(category.parentId));
    setEditing(true);
  };

  const saveCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.updateCategory(category.id, {
        name,
        parentId: parentId ? Number(parentId) : null,
      });
      notify('Category updated!');
      setEditing(false);
      await onCreated();
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  };

  const isBusy = saving || deletingCategoryId !== null;

  return (
    <tr className="categories-table-row">
      <td className="categories-cell categories-cell-id">
        {category.id}
      </td>
      <td className="categories-cell categories-cell-name">
        {editing ? (
          <Input
            aria-label="Category name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            disabled={saving}
            className="categories-edit-control categories-edit-name"
          />
        ) : category.name}
      </td>
      <td className="categories-cell">
        {editing ? (
          <Select
            aria-label="Parent category"
            value={parentId}
            onChange={(event) => setParentId(event.target.value)}
            disabled={saving}
            className="categories-edit-control categories-edit-parent"
          >
            {category.parentId == null && <option value="">Root category</option>}
            {availableParents.map((parent) => (
              <option key={parent.id} value={parent.id}>
                {parent.fullPath}
              </option>
            ))}
          </Select>
        ) : (
          <code className="categories-path">
            {category.path}
          </code>
        )}
      </td>
      <td className="categories-cell categories-cell-full-path">{category.fullPath}</td>
      <td className="categories-cell">
        {editing ? (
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
              onClick={() => setEditing(false)}
              disabled={isBusy}
              className="categories-action categories-action-cancel"
            >
              Cancel
            </Button>
          </form>
        ) : (
          <div className="categories-actions">
            <Button
              type="button"
              onClick={startEditing}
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
        )}
      </td>
    </tr>
  );
}
