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
  const [attrInputs, setAttrInputs] = useState<Record<number, string>>({});

  const setAttrValue = (attributeId: number, value: string) => {
    setAttrInputs((previous) => {
      const next = { ...previous, [attributeId]: value };
      const missing = effectiveAttributes.some(
        (attribute) => attribute.required
          && (!next[attribute.id] || next[attribute.id].trim() === ''),
      );
      onMissingRequiredAttributesChange(missing);
      return next;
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

      const inputs: Record<number, string> = {};
      for (const attribute of attrs) {
        const existing = attributes.find(
          (item) => item.attributeName === attribute.name,
        );
        if (!existing) continue;

        if (attribute.dataType === 'TEXT') {
          inputs[attribute.id] = existing.valueText ?? '';
        } else if (attribute.dataType === 'NUMBER') {
          inputs[attribute.id] = existing.valueNumber == null ? '' : String(existing.valueNumber);
        } else if (attribute.dataType === 'BOOLEAN') {
          inputs[attribute.id] = existing.valueBoolean == null ? '' : String(existing.valueBoolean);
        } else if (attribute.dataType === 'DICTIONARY') {
          const match = (dictEntries[attribute.id] ?? []).find(
            (item) => item.value === existing.dictionaryValue,
          );
          inputs[attribute.id] = match ? String(match.id) : '';
        }
      }

      setEffectiveAttributes(attrs);
      setDictionaryValues(dictEntries);
      setAttrInputs(inputs);
      onMissingRequiredAttributesChange(
        attrs.some((attribute) => attribute.required && (
          inputs[attribute.id] === undefined
          || inputs[attribute.id].trim() === ''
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
          && (!attrInputs[attribute.id] || attrInputs[attribute.id].trim() === ''),
      );

      if (status === 'ACTIVE' && missingRequiredAttribute) {
        await api.updateProduct(productId, {
          status: 'DRAFT',
          version,
        });
      }

      const payload: ProductAttributeInput[] = effectiveAttributes
        .filter((attribute) => attrInputs[attribute.id] !== undefined && attrInputs[attribute.id] !== '')
        .map((attribute) => {
          const raw = attrInputs[attribute.id];
          return {
            attributeId: attribute.id,
            valueText: attribute.dataType === 'TEXT' ? raw : null,
            valueNumber: attribute.dataType === 'NUMBER' ? Number(raw) : null,
            valueBoolean: attribute.dataType === 'BOOLEAN' ? raw === 'true' : null,
            dictionaryValueId: attribute.dataType === 'DICTIONARY' ? Number(raw) : null,
          };
        });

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
      const existing = attributes.find(
        (item) => item.attributeName === attribute.name,
      );
      return !existing
        || existing.orphaned
        || (
          existing.valueText == null
          && existing.valueNumber == null
          && existing.valueBoolean == null
          && existing.dictionaryValue == null
        );
    });
    onMissingRequiredAttributesChange(missingInStoredAttributes);
    setEditing(false);
  };

  if (editing) {
    return (
      <form className="products-attr-edit" onSubmit={saveAttributes}>
        {effectiveAttributes.length === 0 ? (
          <span className="products-empty-attr">No effective attributes.</span>
        ) : effectiveAttributes.map((attribute) => (
          <div
            className={`products-attr-edit-row${attribute.required && (!attrInputs[attribute.id] || attrInputs[attribute.id].trim() === '') ? ' products-attr-missing-required' : ''}`}
            key={attribute.id}
          >
            <label htmlFor={`product-${productId}-attribute-${attribute.id}`}>
              {attribute.name} {attribute.required ? '*' : ''}
              {attribute.required && (!attrInputs[attribute.id] || attrInputs[attribute.id].trim() === '') && (
                <span className="products-attr-required-missing"> Required - missing</span>
              )}
            </label>
            {attribute.dataType === 'TEXT' && (
              <input
                id={`product-${productId}-attribute-${attribute.id}`}
                value={attrInputs[attribute.id] ?? ''}
                onChange={(event) => setAttrValue(attribute.id, event.target.value)}
                disabled={saving}
              />
            )}
            {attribute.dataType === 'NUMBER' && (
              <input
                id={`product-${productId}-attribute-${attribute.id}`}
                type="number"
                step="any"
                value={attrInputs[attribute.id] ?? ''}
                onChange={(event) => setAttrValue(attribute.id, event.target.value)}
                disabled={saving}
              />
            )}
            {attribute.dataType === 'BOOLEAN' && (
              <select
                id={`product-${productId}-attribute-${attribute.id}`}
                value={attrInputs[attribute.id] ?? ''}
                onChange={(event) => setAttrValue(attribute.id, event.target.value)}
                disabled={saving}
              >
                <option value="">-- unset --</option>
                <option value="true">true</option>
                <option value="false">false</option>
              </select>
            )}
            {attribute.dataType === 'DICTIONARY' && (
              <select
                id={`product-${productId}-attribute-${attribute.id}`}
                value={attrInputs[attribute.id] ?? ''}
                onChange={(event) => setAttrValue(attribute.id, event.target.value)}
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
              onClick={() => setAttrValue(attribute.id, '')}
              disabled={saving || !attrInputs[attribute.id]}
            >
              Remove
            </button>
          </div>
        ))}
        <div className="products-actions">
          <button type="submit" className="products-action-button products-action-edit" disabled={saving}>
            {saving
              ? 'Saving…'
              : effectiveAttributes.some(
                (attribute) => attribute.required
                  && (!attrInputs[attribute.id] || attrInputs[attribute.id].trim() === ''),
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
              {attributes.map((attr, index) => (
                <li
                  key={index}
                  className="products-attr-item"
                >
                  <div className="products-attr-top">
                    <span className="products-attr-label">
                      {attr.attributeName || `Attribute #${index + 1}`}
                    </span>
                    <span className="products-attr-value">
                      {formatAttributeValue(attr)}
                    </span>
                  </div>
                  <div className="products-attr-meta">
                    {attr.orphaned && (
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
