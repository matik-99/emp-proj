import { useState } from 'react';
import { api } from '../../api';
import type { Category } from '../../types';
import { CategoriesTable } from './CategoriesTable';
import { CreateCategoryForm } from './CreateCategoryForm';
import '../../styles/categories-view.css';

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
  const [deletingCategoryId, setDeletingCategoryId] = useState<number | null>(null);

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
    <div className="categories-page">
      <CreateCategoryForm
        categories={categories}
        onCreated={onCreated}
        notify={notify}
        onError={onError}
      />
      <CategoriesTable
        categories={categories}
        deletingCategoryId={deletingCategoryId}
        onDelete={deleteCategory}
        onCreated={onCreated}
        notify={notify}
        onError={onError}
      />
    </div>
  );
}
