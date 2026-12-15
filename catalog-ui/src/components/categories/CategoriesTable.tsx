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
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-white">
          Categories ({categories.length})
        </h2>
      </div>

      <div className="w-full overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/85 shadow-[0_10px_25px_-5px_rgb(0_0_0_/_0.35)]">
        <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
          <thead className="border-b border-zinc-700 bg-zinc-800/75 text-xs font-semibold uppercase tracking-[0.06em] text-zinc-400">
            <tr>
              <th scope="col" className="whitespace-nowrap px-4 py-3">ID</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">Name</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">Path</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">Full Path</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="text-zinc-200">
            {categories.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-zinc-400">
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
