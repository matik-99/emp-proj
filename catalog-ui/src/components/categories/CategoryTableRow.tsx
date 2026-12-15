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
    <tr className="border-b border-zinc-800/80 transition-colors last:border-b-0 hover:bg-zinc-800/45">
      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-zinc-400">
        {category.id}
      </td>
      <td className="px-4 py-3 font-semibold text-white">
        {editing ? (
          <Input
            aria-label="Category name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            disabled={saving}
            className="w-full min-w-32 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-white"
          />
        ) : category.name}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <Select
            aria-label="Parent category"
            value={parentId}
            onChange={(event) => setParentId(event.target.value)}
            disabled={saving}
            className="w-full min-w-40 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-white"
          >
            {category.parentId == null && <option value="">Root category</option>}
            {availableParents.map((parent) => (
              <option key={parent.id} value={parent.id}>
                {parent.fullPath}
              </option>
            ))}
          </Select>
        ) : (
          <code className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-1 font-mono text-xs text-zinc-100">
            {category.path}
          </code>
        )}
      </td>
      <td className="px-4 py-3 text-zinc-300">{category.fullPath}</td>
      <td className="px-4 py-3">
        {editing ? (
          <form
            className="flex flex-wrap gap-1.5"
            onSubmit={(event) => void saveCategory(event)}
          >
            <Button
              type="submit"
              disabled={isBusy}
              className="inline-flex cursor-pointer items-center justify-center rounded-md border border-indigo-400/45 bg-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-indigo-300 transition data-[hover]:bg-zinc-700 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55"
            >
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button
              type="button"
              onClick={() => setEditing(false)}
              disabled={isBusy}
              className="inline-flex cursor-pointer items-center justify-center rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 transition data-[hover]:bg-zinc-700 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55"
            >
              Cancel
            </Button>
          </form>
        ) : (
          <div className="flex gap-1.5">
            <Button
              type="button"
              onClick={startEditing}
              disabled={isBusy}
              className="inline-flex cursor-pointer items-center justify-center rounded-md border border-indigo-400/45 bg-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-indigo-300 transition data-[hover]:bg-zinc-700 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55"
            >
              Edit
            </Button>
            <Button
              type="button"
              onClick={() => void onDelete(category)}
              disabled={isBusy}
              className="inline-flex cursor-pointer items-center justify-center rounded-md border border-red-400/45 bg-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-red-300 transition data-[hover]:bg-zinc-700 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55"
            >
              {deletingCategoryId === category.id ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        )}
      </td>
    </tr>
  );
}
