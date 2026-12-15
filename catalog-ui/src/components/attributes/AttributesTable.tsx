import type { Attribute } from '../../types';
import { AttributeTableRow } from './AttributeTableRow';

export function AttributesTable({
  attributes,
  onRefresh,
  notify,
  onError,
}: {
  attributes: Attribute[];
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  return (
    <section className="attributes-section">
      <div className="attributes-header">
        <h2 className="attributes-title">All Attributes ({attributes.length})</h2>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/85 shadow-[0_10px_25px_-5px_rgb(0_0_0_/_0.35)]">
        <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
          <thead className="border-b border-zinc-700 bg-zinc-800/75 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <tr>
              <th scope="col" className="px-4 py-3">ID</th>
              <th scope="col" className="px-4 py-3">Code</th>
              <th scope="col" className="px-4 py-3">Name</th>
              <th scope="col" className="px-4 py-3">Type</th>
              <th scope="col" className="px-4 py-3">Required</th>
              <th scope="col" className="px-4 py-3">Multi-valued</th>
              <th scope="col" className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800 text-zinc-200">
            {attributes.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-zinc-400">
                  No attributes found.
                </td>
              </tr>
            ) : (
              attributes.map((attribute) => (
                <AttributeTableRow
                  key={attribute.id}
                  attribute={attribute}
                  onRefresh={onRefresh}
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
