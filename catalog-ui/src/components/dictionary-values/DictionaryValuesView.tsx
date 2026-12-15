import { useState } from 'react';
import { Field, Label, Select } from '@headlessui/react';
import { api } from '../../api';
import type { Attribute, DictionaryValue } from '../../types';
import { CreateDictionaryValueForm } from './CreateDictionaryValueForm';
import { DictionaryValuesTable } from './DictionaryValuesTable';
import '../../styles/dictionary-values.css';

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
    <section className="dictionary-page">
      <header className="dictionary-page-header">
        <h2 className="dictionary-page-title">Dictionary Values</h2>
        <p className="dictionary-page-description">
          Manage the available values for a dictionary attribute.
        </p>
      </header>

      <Field className="dictionary-attribute-field">
        <Label className="dictionary-field-label">Dictionary attribute</Label>
        <Select
          value={attributeId}
          onChange={(event) => void loadDictionaryValues(event.target.value)}
          className="dictionary-control"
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
        <div className="dictionary-content">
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
