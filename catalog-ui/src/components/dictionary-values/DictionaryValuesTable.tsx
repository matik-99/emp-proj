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
    <section className="dictionary-table-section">
      <div className="dictionary-table-header">
        <h3 className="dictionary-table-title">
          Values <span className="dictionary-table-title-count">({dictionaryValues.length})</span>
        </h3>
      </div>

      <div className="dictionary-table-wrapper">
        <table className="dictionary-table">
          <thead className="dictionary-table-head">
            <tr>
              <th scope="col" className="dictionary-table-heading">
                ID
              </th>
              <th scope="col" className="dictionary-table-heading">
                Value
              </th>
              <th scope="col" className="dictionary-table-heading">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="dictionary-table-body">
            {dictionaryValues.length === 0 ? (
              <tr>
                <td colSpan={3} className="dictionary-empty-cell">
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
