import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import { useState, type FormEvent } from 'react';
import { api } from '../../api';
import type {
  Attribute,
  DictionaryValue,
  ProductAttributeEntry,
  ProductAttributeInput,
} from '../../types';
import { formatAttributeValue } from './productAttributeHelpers';

export function ProductAttributeCell({
  productId,
  categoryId,
  status,
  version,
  attributes,
  onMissingRequiredAttributesChange,
  onRefresh,
  notify,
  onError,
}: {
  productId: number;
  categoryId: number;
  status: string;
  version: number;
  attributes: ProductAttributeEntry[];
  onMissingRequiredAttributesChange: (missing: boolean) => void;
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [effectiveAttributes, setEffectiveAttributes] = useState<Attribute[]>([]);
  const [dictionaryValues, setDictionaryValues] = useState<Record<number, DictionaryValue[]>>({});
  const [attrInputs, setAttrInputs] = useState<Record<number, string[]>>({});

  const hasAttributeValue = (attributeId: number, inputs = attrInputs) =>
    (inputs[attributeId] ?? []).some((value) => value.trim() !== '');

  const updateAttrInputs = (update: (previous: Record<number, string[]>) => Record<number, string[]>) => {
    setAttrInputs((previous) => {
      const next = update(previous);
      const missing = effectiveAttributes.some(
        (attribute) => attribute.required
          && !hasAttributeValue(attribute.id, next),
      );
      onMissingRequiredAttributesChange(missing);
      return next;
    });
  };

  const setAttrValue = (attributeId: number, index: number, value: string) => {
    updateAttrInputs((previous) => {
      const values = [...(previous[attributeId] ?? [''])];
      values[index] = value;
      return { ...previous, [attributeId]: values };
    });
  };

  const addAttrValue = (attributeId: number) => {
    updateAttrInputs((previous) => ({
      ...previous,
      [attributeId]: [...(previous[attributeId] ?? ['']), ''],
    }));
  };

  const removeAttrValue = (attributeId: number, index: number) => {
    updateAttrInputs((previous) => {
      const values = [...(previous[attributeId] ?? [''])];
      if (values.length === 1) {
        values[0] = '';
      } else {
        values.splice(index, 1);
      }
      return { ...previous, [attributeId]: values };
    });
  };

  const startEditing = async () => {
    setLoading(true);
    try {
      const attrs = await api.getCategoryEffectiveAttributes(String(categoryId));
      const dictEntries: Record<number, DictionaryValue[]> = {};

      await Promise.all(attrs.map(async (attribute) => {
        if (attribute.dataType === 'DICTIONARY') {
          const page = await api.getDictionaryValues(attribute.id);
          dictEntries[attribute.id] = page.content ?? [];
        }
      }));

      const inputs: Record<number, string[]> = {};
      for (const attribute of attrs) {
        const existing = attributes.filter(
          (item) => item.attributeName === attribute.name,
        );
        if (existing.length === 0) continue;

        const storedValues = existing.map((item) => {
          if (attribute.dataType === 'TEXT') return item.valueText ?? '';
          if (attribute.dataType === 'NUMBER') {
            return item.valueNumber == null ? '' : String(item.valueNumber);
          }
          if (attribute.dataType === 'BOOLEAN') {
            return item.valueBoolean == null ? '' : String(item.valueBoolean);
          }
          const match = (dictEntries[attribute.id] ?? []).find(
            (dictionaryValue) => dictionaryValue.value === item.dictionaryValue,
          );
          return match ? String(match.id) : '';
        });
        inputs[attribute.id] = attribute.multiValued ? storedValues : storedValues.slice(0, 1);
      }

      setEffectiveAttributes(attrs);
      setDictionaryValues(dictEntries);
      setAttrInputs(inputs);
      onMissingRequiredAttributesChange(
        attrs.some((attribute) => attribute.required && (
          !(inputs[attribute.id] ?? []).some((value) => value.trim() !== '')
        )),
      );
      setEditing(true);
    } catch (err) {
      onError(err);
    } finally {
      setLoading(false);
    }
  };

  const saveAttributes = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);

    try {
      const missingRequiredAttribute = effectiveAttributes.some(
        (attribute) => attribute.required
          && !hasAttributeValue(attribute.id),
      );

      if (status === 'ACTIVE' && missingRequiredAttribute) {
        await api.updateProduct(productId, {
          status: 'DRAFT',
          version,
        });
      }

      const payload: ProductAttributeInput[] = effectiveAttributes.flatMap((attribute) =>
        (attrInputs[attribute.id] ?? [])
          .filter((raw) => raw.trim() !== '')
          .map((raw) => ({
            attributeId: attribute.id,
            valueText: attribute.dataType === 'TEXT' ? raw : null,
            valueNumber: attribute.dataType === 'NUMBER' ? Number(raw) : null,
            valueBoolean: attribute.dataType === 'BOOLEAN' ? raw === 'true' : null,
            dictionaryValueId: attribute.dataType === 'DICTIONARY' ? Number(raw) : null,
          })),
      );

      await api.updateProductAttributes(productId, payload);
      notify('Product attributes updated!');
      setEditing(false);
      onMissingRequiredAttributesChange(missingRequiredAttribute);
      await onRefresh();
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  };

  const removeAllAttributes = async () => {
    setSaving(true);
    try {
      if (status === 'ACTIVE' && effectiveAttributes.some((attribute) => attribute.required)) {
        await api.updateProduct(productId, {
          status: 'DRAFT',
          version,
        });
      }
      await api.updateProductAttributes(productId, []);
      notify('Product attributes removed!');
      setEditing(false);
      onMissingRequiredAttributesChange(
        effectiveAttributes.some((attribute) => attribute.required),
      );
      await onRefresh();
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  };

  const cancelEditing = () => {
    const missingInStoredAttributes = effectiveAttributes.some((attribute) => {
      if (!attribute.required) return false;
      const existingValues = attributes.filter(
        (item) => item.attributeName === attribute.name,
      );
      return !existingValues.some((existing) => (
        !existing.orphaned
        && (existing.valueText != null
          || existing.valueNumber != null
          || existing.valueBoolean != null
          || existing.dictionaryValue != null)
      ));
    });
    onMissingRequiredAttributesChange(missingInStoredAttributes);
    setEditing(false);
  };

  // TODO: refactor below if time allows
  if (editing) {
    return (
      <form className="products-attr-edit" onSubmit={saveAttributes}>
        {effectiveAttributes.length === 0 ? (
          <span className="products-empty-attr">No effective attributes.</span>
        ) : effectiveAttributes.map((attribute) => {
          const values = attrInputs[attribute.id] ?? [''];
          const missing = attribute.required && !hasAttributeValue(attribute.id);
          return (
            <div key={attribute.id}>
              {values.map((value, index) => {
                const inputId = `product-${productId}-attribute-${attribute.id}-${index}`;
                return (
                  <div
                    className={`products-attr-edit-row${missing ? ' products-attr-missing-required' : ''}`}
                    key={inputId}
                  >
                    <label htmlFor={inputId}>
                      {attribute.name} {attribute.required ? '*' : ''}
                      {missing && (
                        <span className="products-attr-required-missing"> Required - missing</span>
                      )}
                    </label>
                    {attribute.dataType === 'TEXT' && (
                      <input
                        id={inputId}
                        value={value}
                        onChange={(event) => setAttrValue(attribute.id, index, event.target.value)}
                        disabled={saving}
                      />
                    )}
                    {attribute.dataType === 'NUMBER' && (
                      <input
                        id={inputId}
                        type="number"
                        step="any"
                        value={value}
                        onChange={(event) => setAttrValue(attribute.id, index, event.target.value)}
                        disabled={saving}
                      />
                    )}
                    {attribute.dataType === 'BOOLEAN' && (
                      <select
                        id={inputId}
                        value={value}
                        onChange={(event) => setAttrValue(attribute.id, index, event.target.value)}
                        disabled={saving}
                      >
                        <option value="">-- unset --</option>
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </select>
                    )}
                    {attribute.dataType === 'DICTIONARY' && (
                      <select
                        id={inputId}
                        value={value}
                        onChange={(event) => setAttrValue(attribute.id, index, event.target.value)}
                        disabled={saving}
                      >
                        <option value="">-- unset --</option>
                        {(dictionaryValues[attribute.id] ?? []).map((item) => (
                          <option key={item.id} value={item.id}>{item.value}</option>
                        ))}
                      </select>
                    )}
                    <button
                      type="button"
                      className="products-action-button"
                      onClick={() => removeAttrValue(attribute.id, index)}
                      disabled={saving || (!attribute.multiValued && !value)}
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
              {attribute.multiValued && (
                <button
                  type="button"
                  className="products-action-button"
                  onClick={() => addAttrValue(attribute.id)}
                  disabled={saving}
                >
                  Add value
                </button>
              )}
            </div>
          );
        })}
        <div className="products-actions">
          <button type="submit" className="products-action-button products-action-edit" disabled={saving}>
            {saving
              ? 'Saving…'
              : effectiveAttributes.some(
                (attribute) => attribute.required
                  && !hasAttributeValue(attribute.id),
              )
                ? 'Save attributes as Draft'
                : 'Save attributes'}
          </button>
          {effectiveAttributes.length > 0 && (
            <button
              type="button"
              className="products-action-button products-action-delete"
              onClick={() => void removeAllAttributes()}
              disabled={saving}
            >
              Remove all
            </button>
          )}
          <button
            type="button"
            className="products-action-button"
            onClick={cancelEditing}
            disabled={saving}
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  if (attributes.length === 0) {
    return (
      <div className="products-attr-box">
        <span className="products-empty-attr">—</span>{' '}
        <button
          type="button"
          className="products-action-button products-action-edit"
          onClick={() => void startEditing()}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Edit attributes'}
        </button>
      </div>
    );
  }

  return (
    <Disclosure>
      {({ open }) => (
        <div className="products-attr-box">
          <DisclosureButton className="products-attr-toggle">
            <span>
              {open ? 'Hide' : 'Show'} ({attributes.length})
            </span>
          </DisclosureButton>
          <DisclosurePanel className="products-attr-panel">
            <ul className="products-attr-list">
              {attributes.reduce<Array<{ name: string; values: ProductAttributeEntry[] }>>(
                (groups, attr) => {
                  const name = attr.attributeName || `Attribute #${groups.length + 1}`;
                  const existing = groups.find((group) => group.name === name);
                  if (existing) existing.values.push(attr);
                  else groups.push({ name, values: [attr] });
                  return groups;
                },
                [],
              ).map((group) => (
                <li
                  key={group.name}
                  className="products-attr-item"
                >
                  <div className="products-attr-top">
                    <span className="products-attr-label">
                      {group.name}
                    </span>
                    <span className="products-attr-value">
                      {group.values.map(formatAttributeValue).join(' · ')}
                    </span>
                  </div>
                  <div className="products-attr-meta">
                    {group.values.some((attr) => attr.orphaned) && (
                      <span className="products-attr-orphan">orphaned</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="products-action-button products-action-edit"
              onClick={() => void startEditing()}
              disabled={loading}
              style={{ marginTop: 8 }}
            >
              {loading ? 'Loading…' : 'Edit attributes'}
            </button>
          </DisclosurePanel>
        </div>
      )}
    </Disclosure>
  );
}
