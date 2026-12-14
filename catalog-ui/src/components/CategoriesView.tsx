import { useState, type FormEvent } from 'react';
import { api } from '../api';
import type { Category } from '../types';

interface CategoriesViewProps {
  categories: Category[];
  onCreated: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}

export function CategoriesView({
  categories,
  onCreated,
  notify,
  onError,
}: CategoriesViewProps) {
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');
  const [deletingCategoryId, setDeletingCategoryId] = useState<number | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await api.createCategory({
        name,
        parentId: parentId ? Number(parentId) : null,
      });
      setName('');
      notify('Category created!');
      await onCreated();
    } catch (err) {
      onError(err);
    }
  };

  const deleteCategory = async (category: Category) => {
    if (!window.confirm(`Delete category "${category.fullPath}"?`)) return;

    setDeletingCategoryId(category.id);
    try {
      await api.deleteCategory(category.id);
      notify('Category deleted!');
      await onCreated();
    } catch (err) {
      onError(err);
    } finally {
      setDeletingCategoryId(null);
    }
  };

  return (
    <div>
      <h2>Create Category</h2>
      <form onSubmit={submit} style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <input
          placeholder="Category name (e.g. Books)"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          style={{ padding: 8, flex: 1 }}
        />
        <select value={parentId} onChange={(event) => setParentId(event.target.value)} style={{ padding: 8 }}>
          <option value="">-- Root Category --</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.fullPath} (id: {category.id})
            </option>
          ))}
        </select>
        <button type="submit" style={{ padding: '8px 16px' }}>Create</button>
      </form>

      <h2>Categories ({categories.length})</h2>
      <table border={1} cellPadding={8} style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>ID</th><th>Name</th><th>Path</th><th>Full Path</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {categories.map((category) => (
            <tr key={category.id}>
              <td>{category.id}</td>
              <td>{category.name}</td>
              <td><code>{category.path}</code></td>
              <td>{category.fullPath}</td>
              <td>
                <button
                  type="button"
                  onClick={() => void deleteCategory(category)}
                  disabled={deletingCategoryId !== null}
                >
                  {deletingCategoryId === category.id ? 'Deleting…' : 'Delete'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
