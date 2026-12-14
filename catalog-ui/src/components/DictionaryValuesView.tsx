import { useState, type FormEvent } from 'react';
import { api } from '../api';
import type { Attribute, DictionaryValue } from '../types';

interface DictionaryValuesViewProps {
  attributes: Attribute[];
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}

export function DictionaryValuesView({
  attributes,
  notify,
  onError,
}: DictionaryValuesViewProps) {
  const [dictAttrId, setDictAttrId] = useState('');
  const [dictValue, setDictValue] = useState('');
  const [dictItems, setDictItems] = useState<DictionaryValue[]>([]);
  const [editingDictValueId, setEditingDictValueId] = useState<number | null>(null);
  const [editingDictValue, setEditingDictValue] = useState('');
  const [savingDictValueId, setSavingDictValueId] = useState<number | null>(null);
  const [deletingDictValueId, setDeletingDictValueId] = useState<number | null>(null);

  const loadDict = async (attributeId: string) => {
    setDictAttrId(attributeId);
    setEditingDictValueId(null);
    if (!attributeId) {
      setDictItems([]);
      return;
    }
    try {
      const page = await api.getDictionaryValues(attributeId);
      setDictItems(page.content || []);
    } catch (err) {
      onError(err);
    }
  };

  const addDict = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await api.addDictionaryValue(Number(dictAttrId), dictValue);
      setDictValue('');
      notify('Dictionary value added!');
      await loadDict(dictAttrId);
    } catch (err) {
      onError(err);
    }
  };

  const saveDictValue = async (event: FormEvent<HTMLFormElement>, item: DictionaryValue) => {
    event.preventDefault();
    setSavingDictValueId(item.id);
    try {
      await api.updateDictionaryValue(Number(dictAttrId), item.id, editingDictValue);
      setEditingDictValueId(null);
      notify('Dictionary value updated!');
      await loadDict(dictAttrId);
    } catch (err) {
      onError(err);
    } finally {
      setSavingDictValueId(null);
    }
  };

  const deleteDictValue = async (item: DictionaryValue) => {
    if (!window.confirm(`Delete dictionary value "${item.value}"?`)) return;

    setDeletingDictValueId(item.id);
    try {
      await api.deleteDictionaryValue(Number(dictAttrId), item.id);
      notify('Dictionary value deleted!');
      await loadDict(dictAttrId);
    } catch (err) {
      onError(err);
    } finally {
      setDeletingDictValueId(null);
    }
  };

  return (
    <div>
      <h2>Dictionary Values</h2>
      <select value={dictAttrId} onChange={(event) => void loadDict(event.target.value)}>
        <option value="">Select DICTIONARY Attribute</option>
        {attributes.filter((attribute) => attribute.dataType === 'DICTIONARY').map((attribute) => (
          <option key={attribute.id} value={attribute.id}>{attribute.name} ({attribute.code})</option>
        ))}
      </select>
      {dictAttrId && (
        <div style={{ marginTop: 8 }}>
          <form onSubmit={addDict} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input placeholder="New dictionary value" value={dictValue} onChange={(event) => setDictValue(event.target.value)} required />
            <button type="submit">Add Value</button>
          </form>
          <ul>
            {dictItems.map((item) => (
              <li key={item.id}>
                {editingDictValueId === item.id ? (
                  <form
                    onSubmit={(event) => void saveDictValue(event, item)}
                    style={{ display: 'inline-flex', gap: 8 }}
                  >
                    <input
                      aria-label={`Dictionary value ${item.value}`}
                      value={editingDictValue}
                      onChange={(event) => setEditingDictValue(event.target.value)}
                      required
                    />
                    <button type="submit" disabled={savingDictValueId !== null}>
                      {savingDictValueId === item.id ? 'Saving…' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingDictValueId(null)}
                      disabled={savingDictValueId !== null}
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    {item.value} (id: {item.id}){' '}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDictValueId(item.id);
                        setEditingDictValue(item.value);
                      }}
                      disabled={
                        editingDictValueId !== null
                        || savingDictValueId !== null
                        || deletingDictValueId !== null
                      }
                    >
                      Edit
                    </button>{' '}
                    <button
                      type="button"
                      onClick={() => void deleteDictValue(item)}
                      disabled={
                        editingDictValueId !== null
                        || savingDictValueId !== null
                        || deletingDictValueId !== null
                      }
                    >
                      {deletingDictValueId === item.id ? 'Deleting…' : 'Delete'}
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
