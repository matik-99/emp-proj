import { useEffect, useState } from 'react';
import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from '@headlessui/react';
import { api } from '../../../../api';
import type { DictionaryValue } from '../../../../types';

export function DictionaryValueFilter({
  dictionaryAttributeIdFilter,
  dictionaryValueIdFilter,
  onDictionaryValueChange,
  onError,
}: {
  dictionaryAttributeIdFilter: number;
  dictionaryValueIdFilter: number | undefined;
  onDictionaryValueChange: (dictionaryValueId: number | undefined) => void;
  onError: (error: unknown) => void;
}) {
  const [dictionaryValues, setDictionaryValues] = useState<DictionaryValue[]>([]);
  const [selectedDictionaryValue, setSelectedDictionaryValue] = useState<DictionaryValue | null>(
    null,
  );
  const [valueQuery, setValueQuery] = useState('');

  useEffect(() => {
    let active = true;
    const timeoutId = window.setTimeout(() => {
      void api
        .getDictionaryValues(dictionaryAttributeIdFilter, valueQuery.trim())
        .then((page) => {
          if (active) setDictionaryValues(page.content ?? []);
        })
        .catch((error: unknown) => {
          if (active) onError(error);
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [dictionaryAttributeIdFilter, onError, valueQuery]);

  return (
    <div className="products-filter">
      <label className="products-filter-label" htmlFor="products-dictionary-value">
        Dictionary value
      </label>
      <Combobox
        value={dictionaryValueIdFilter == null ? null : selectedDictionaryValue}
        by="id"
        onChange={(dictionaryValue) => {
          setSelectedDictionaryValue(dictionaryValue);
          onDictionaryValueChange(dictionaryValue?.id);
          setValueQuery('');
        }}
      >
        <div className="products-filter-combobox">
          <ComboboxInput
            id="products-dictionary-value"
            className="products-filter-combobox-input"
            aria-label="Dictionary value"
            displayValue={(dictionaryValue: DictionaryValue | null) =>
              dictionaryValue?.value ?? ''
            }
            placeholder="Search or select a value"
            onChange={(event) => {
              setValueQuery(event.target.value);
              setDictionaryValues([]);
              setSelectedDictionaryValue(null);
              onDictionaryValueChange(undefined);
            }}
          />
          {dictionaryValueIdFilter != null ? (
            <button
              type="button"
              className="products-filter-combobox-clear"
              aria-label="Clear dictionary value"
              onClick={() => {
                setSelectedDictionaryValue(null);
                onDictionaryValueChange(undefined);
                setValueQuery('');
              }}
            >
              ×
            </button>
          ) : null}
          <ComboboxOptions anchor="bottom start" className="products-filter-combobox-options">
            {dictionaryValues.length === 0 ? (
              <div className="products-filter-combobox-empty">No dictionary values found.</div>
            ) : (
              dictionaryValues.map((dictionaryValue) => (
                <ComboboxOption
                  key={dictionaryValue.id}
                  value={dictionaryValue}
                  className="products-filter-combobox-option"
                >
                  {dictionaryValue.value}
                </ComboboxOption>
              ))
            )}
          </ComboboxOptions>
        </div>
      </Combobox>
    </div>
  );
}
