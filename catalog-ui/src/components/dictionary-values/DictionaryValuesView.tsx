import { useState } from 'react';
import { Field, Label, Select } from '@headlessui/react';
import { api } from '../../api';
import type { Attribute, DictionaryValue } from '../../types';
import { CreateDictionaryValueForm } from './CreateDictionaryValueForm';
import { DictionaryValuesTable } from './DictionaryValuesTable';

export function DictionaryValuesView({
  attributes,
  notify,
  onError,
}: {
  attributes: Attribute[];
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [attributeId, setAttributeId] = useState('');
  const [dictionaryValues, setDictionaryValues] = useState<DictionaryValue[]>([]);

  const loadDictionaryValues = async (selectedAttributeId: string) => {
    setAttributeId(selectedAttributeId);
    if (!selectedAttributeId) {
      setDictionaryValues([]);
      return;
    }

    try {
      const page = await api.getDictionaryValues(selectedAttributeId);
      setDictionaryValues(page.content ?? []);
    } catch (error) {
      onError(error);
    }
  };

  const refreshDictionaryValues = () => loadDictionaryValues(attributeId);

  return (
    <section className="space-y-5 text-left text-zinc-100">
      <header className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight text-white">Dictionary Values</h2>
        <p className="text-sm text-zinc-400">
          Manage the available values for a dictionary attribute.
        </p>
      </header>

      <Field className="block max-w-xl space-y-1.5">
        <Label className="text-sm font-medium text-zinc-200">Dictionary attribute</Label>
        <Select
          value={attributeId}
          onChange={(event) => void loadDictionaryValues(event.target.value)}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 shadow-sm transition data-[focus]:border-indigo-400 data-[focus]:outline-2 data-[focus]:outline-indigo-400/30"
        >
          <option value="">Select a dictionary attribute</option>
          {attributes
            .filter((attribute) => attribute.dataType === 'DICTIONARY')
            .map((attribute) => (
              <option key={attribute.id} value={attribute.id}>
                {attribute.name} ({attribute.code})
              </option>
            ))}
        </Select>
      </Field>

      {attributeId !== '' ? (
        <div className="space-y-5">
          <CreateDictionaryValueForm
            key={attributeId}
            attributeId={Number(attributeId)}
            onRefresh={refreshDictionaryValues}
            notify={notify}
            onError={onError}
          />
          <DictionaryValuesTable
            key={attributeId}
            attributeId={Number(attributeId)}
            dictionaryValues={dictionaryValues}
            onRefresh={refreshDictionaryValues}
            notify={notify}
            onError={onError}
          />
        </div>
      ) : null}
    </section>
  );
}
