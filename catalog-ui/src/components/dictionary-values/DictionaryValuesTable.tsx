import { useState } from 'react';
import { api } from '../../api';
import type { DictionaryValue } from '../../types';
import { DictionaryValueTableRow } from './DictionaryValueTableRow';

export function DictionaryValuesTable({
  attributeId,
  dictionaryValues,
  onRefresh,
  notify,
  onError,
}: {
  attributeId: number;
  dictionaryValues: DictionaryValue[];
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const isBusy = editingId !== null || savingId !== null || deletingId !== null;

  const saveValue = async (item: DictionaryValue, value: string) => {
    setSavingId(item.id);
    try {
      await api.updateDictionaryValue(attributeId, item.id, value);
      setEditingId(null);
      notify('Dictionary value updated!');
      await onRefresh();
    } catch (error) {
      onError(error);
    } finally {
      setSavingId(null);
    }
  };

  const deleteValue = async (item: DictionaryValue) => {
    if (!window.confirm(`Delete dictionary value "${item.value}"?`)) return;

    setDeletingId(item.id);
    try {
      await api.deleteDictionaryValue(attributeId, item.id);
      notify('Dictionary value deleted!');
      await onRefresh();
    } catch (error) {
      onError(error);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-white">
          Values <span className="text-sm font-normal text-zinc-400">({dictionaryValues.length})</span>
        </h3>
      </div>

      <div className="w-full overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/85 shadow-[0_10px_25px_-5px_rgb(0_0_0_/_0.35)]">
        <table className="w-full min-w-[32rem] text-left text-sm leading-5">
          <thead className="border-b border-zinc-700 bg-zinc-800/75 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <tr>
              <th scope="col" className="px-4 py-3">ID</th>
              <th scope="col" className="px-4 py-3">Value</th>
              <th scope="col" className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="text-zinc-200">
            {dictionaryValues.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-zinc-400">
                  No dictionary values found.
                </td>
              </tr>
            ) : (
              dictionaryValues.map((item) => (
                <DictionaryValueTableRow
                  key={item.id}
                  item={item}
                  editing={editingId === item.id}
                  saving={savingId === item.id}
                  deleting={deletingId === item.id}
                  actionsDisabled={isBusy ? editingId !== item.id : false}
                  onEdit={() => setEditingId(item.id)}
                  onCancel={() => setEditingId(null)}
                  onSave={(value) => void saveValue(item, value)}
                  onDelete={() => void deleteValue(item)}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
