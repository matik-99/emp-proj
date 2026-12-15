import { Button } from '@headlessui/react';
import type { Category } from '../../types';

export function CategoriesTable({
  categories,
  deletingCategoryId,
  onDelete,
}: {
  categories: Category[];
  deletingCategoryId: number | null;
  onDelete: (category: Category) => Promise<void>;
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
                <tr
                  key={category.id}
                  className="border-b border-zinc-800/80 transition-colors last:border-b-0 hover:bg-zinc-800/45"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-zinc-400">
                    {category.id}
                  </td>
                  <td className="px-4 py-3 font-semibold text-white">
                    {category.name}
                  </td>
                  <td className="px-4 py-3">
                    <code className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-1 font-mono text-xs text-zinc-100">
                      {category.path}
                    </code>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{category.fullPath}</td>
                  <td className="px-4 py-3">
                    <Button
                      type="button"
                      onClick={() => void onDelete(category)}
                      disabled={deletingCategoryId !== null}
                      className="inline-flex cursor-pointer items-center justify-center rounded-md border border-red-400/45 bg-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-red-300 transition data-[hover]:bg-zinc-700 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-55"
                    >
                      {deletingCategoryId === category.id ? 'Deleting...' : 'Delete'}
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
