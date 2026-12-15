import { useState, type FormEvent } from 'react';
import { api } from '../../../api';
import type {
  Attribute,
  DictionaryValue,
  ProductAttributeEntry,
  ProductAttributeInput,
} from '../../../types';
import { ProductAttributeDisplay } from './ProductAttributeDisplay';
import { ProductAttributeEditForm } from './ProductAttributeEditForm';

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

  const updateAttrInputs = (
    update: (previous: Record<number, string[]>) => Record<number, string[]>,
  ) => {
    setAttrInputs((previous) => {
      const next = update(previous);
      const missing = effectiveAttributes.some(
        (attribute) => attribute.required && !hasAttributeValue(attribute.id, next),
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

      await Promise.all(
        attrs.map(async (attribute) => {
          if (attribute.dataType === 'DICTIONARY') {
            const page = await api.getDictionaryValues(attribute.id);
            dictEntries[attribute.id] = page.content ?? [];
          }
        }),
      );

      const inputs: Record<number, string[]> = {};
      for (const attribute of attrs) {
        const existing = attributes.filter((item) => item.attributeName === attribute.name);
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
        attrs.some(
          (attribute) =>
            attribute.required &&
            !(inputs[attribute.id] ?? []).some((value) => value.trim() !== ''),
        ),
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
        (attribute) => attribute.required && !hasAttributeValue(attribute.id),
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
      const existingValues = attributes.filter((item) => item.attributeName === attribute.name);
      return !existingValues.some(
        (existing) =>
          !existing.orphaned &&
          (existing.valueText != null ||
            existing.valueNumber != null ||
            existing.valueBoolean != null ||
            existing.dictionaryValue != null),
      );
    });
    onMissingRequiredAttributesChange(missingInStoredAttributes);
    setEditing(false);
  };

  if (editing) {
    const missingRequiredAttribute = effectiveAttributes.some(
      (attribute) => attribute.required && !hasAttributeValue(attribute.id),
    );
    return (
      <ProductAttributeEditForm
        attributes={effectiveAttributes}
        dictionaryValues={dictionaryValues}
        inputs={attrInputs}
        productId={productId}
        saving={saving}
        saveLabel={
          saving
            ? 'Saving…'
            : missingRequiredAttribute
              ? 'Save attributes as Draft'
              : 'Save attributes'
        }
        onAddValue={addAttrValue}
        onCancel={cancelEditing}
        onRemoveAll={() => void removeAllAttributes()}
        onRemoveValue={removeAttrValue}
        onSubmit={saveAttributes}
        onValueChange={setAttrValue}
        isRequiredValueMissing={(attributeId) =>
          effectiveAttributes.some(
            (attribute) =>
              attribute.id === attributeId && attribute.required && !hasAttributeValue(attributeId),
          )
        }
      />
    );
  }

  return (
    <ProductAttributeDisplay
      attributes={attributes}
      loading={loading}
      onEdit={() => void startEditing()}
    />
  );
}
