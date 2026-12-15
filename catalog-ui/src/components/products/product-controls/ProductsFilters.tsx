import { useEffect, useState } from 'react';
import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from '@headlessui/react';
import { api } from '../../../api';
import type { Attribute, Category, DictionaryValue, ProductStatusFilter } from '../../../types';

export function ProductsFilters({
  categories,
  categoryIdFilter,
  onCategoryChange,
  dictionaryAttributeIdFilter,
  onDictionaryAttributeChange,
  dictionaryValueIdFilter,
  onDictionaryValueChange,
  statusFilter,
  onStatusChange,
  onError,
}: {
  categories: Category[];
  categoryIdFilter: number | undefined;
  onCategoryChange: (categoryId: number | undefined) => void;
  dictionaryAttributeIdFilter: number | undefined;
  onDictionaryAttributeChange: (attributeId: number | undefined) => void;
  dictionaryValueIdFilter: number | undefined;
  onDictionaryValueChange: (dictionaryValueId: number | undefined) => void;
  statusFilter: ProductStatusFilter;
  onStatusChange: (status: ProductStatusFilter) => void;
  onError: (error: unknown) => void;
}) {
  const [dictionaryAttributes, setDictionaryAttributes] = useState<Attribute[]>([]);
  const [dictionaryValues, setDictionaryValues] = useState<DictionaryValue[]>([]);
  const [selectedDictionaryValue, setSelectedDictionaryValue] = useState<DictionaryValue | null>(
    null,
  );
  const [valueQuery, setValueQuery] = useState('');

  useEffect(() => {
    let active = true;
    void api
      .getAttributes()
      .then((attributes) => {
        if (active) {
          setDictionaryAttributes(attributes.filter((attribute) => attribute.dataType === 'DICTIONARY'));
        }
      })
      .catch((error: unknown) => {
        if (active) onError(error);
      });
    return () => {
      active = false;
    };
  }, [onError]);

  useEffect(() => {
    if (dictionaryAttributeIdFilter === undefined) return;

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
    <>
      <label className="products-filter">
        <span className="products-filter-label">Category</span>
        <select
          className="products-filter-select"
          value={categoryIdFilter ?? ''}
          onChange={(event) => {
            const { value } = event.target;
            if (value === '') {
              onCategoryChange(undefined);
              return;
            }
            const categoryId = Number(value);
            if (Number.isSafeInteger(categoryId) && categoryId > 0) {
              onCategoryChange(categoryId);
            }
          }}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.fullPath}
            </option>
          ))}
        </select>
      </label>
      <label className="products-filter">
        <span className="products-filter-label">Status</span>
        <select
          className="products-filter-select products-filter-status-select"
          value={statusFilter}
          onChange={(event) => {
            const { value } = event.target;
            if (value === '' || value === 'DRAFT' || value === 'ACTIVE') {
              onStatusChange(value);
            }
          }}
        >
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="ACTIVE">Active</option>
        </select>
      </label>
      <label className="products-filter">
        <span className="products-filter-label">Dictionary attribute</span>
        <select
          className="products-filter-select"
          value={dictionaryAttributeIdFilter ?? ''}
          onChange={(event) => {
            const value = event.target.value;
            if (value === '') {
              setValueQuery('');
              setDictionaryValues([]);
              setSelectedDictionaryValue(null);
              onDictionaryAttributeChange(undefined);
              return;
            }
            const attributeId = Number(value);
            if (Number.isSafeInteger(attributeId) && attributeId > 0) {
              setValueQuery('');
              setDictionaryValues([]);
              setSelectedDictionaryValue(null);
              onDictionaryAttributeChange(attributeId);
            }
          }}
        >
          <option value="">All dictionary attributes</option>
          {dictionaryAttributes.map((attribute) => (
            <option key={attribute.id} value={attribute.id}>
              {attribute.name}
            </option>
          ))}
        </select>
      </label>
      {dictionaryAttributeIdFilter !== undefined ? (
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
              <ComboboxOptions
                anchor="bottom start"
                className="products-filter-combobox-options"
              >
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
      ) : null}
    </>
  );
}
