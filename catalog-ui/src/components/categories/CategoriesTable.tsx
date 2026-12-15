import type { Category } from '../../types';
import { CategoryTableRow } from './CategoryTableRow';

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
  return (
    <section className="categories-section">
      <div className="categories-header">
        <h2 className="categories-title">
          Categories ({categories.length})
        </h2>
      </div>

      <div className="categories-table-wrapper">
        <table className="categories-table">
          <thead className="categories-table-head">
            <tr>
              <th scope="col" className="categories-table-heading">ID</th>
              <th scope="col" className="categories-table-heading">Name</th>
              <th scope="col" className="categories-table-heading">Path</th>
              <th scope="col" className="categories-table-heading">Full Path</th>
              <th scope="col" className="categories-table-heading">Actions</th>
            </tr>
          </thead>
          <tbody className="categories-table-body">
            {categories.length === 0 ? (
              <tr>
                <td colSpan={5} className="categories-empty-cell">
                  No categories found.
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <CategoryTableRow
                  key={category.id}
                  category={category}
                  categories={categories}
                  deletingCategoryId={deletingCategoryId}
                  onDelete={onDelete}
                  onCreated={onCreated}
                  notify={notify}
                  onError={onError}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
