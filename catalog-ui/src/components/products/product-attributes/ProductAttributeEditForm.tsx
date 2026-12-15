import type { FormEventHandler } from 'react';
import type { Attribute, DictionaryValue } from '../../../types';
import { ProductAttributeEditRow } from './ProductAttributeEditRow';

export function ProductAttributeEditForm({
  attributes,
  dictionaryValues,
  inputs,
  productId,
  saving,
  saveLabel,
  onAddValue,
  onCancel,
  onRemoveAll,
  onRemoveValue,
  onSubmit,
  onValueChange,
  isRequiredValueMissing,
}: {
  attributes: Attribute[];
  dictionaryValues: Record<number, DictionaryValue[]>;
  inputs: Record<number, string[]>;
  productId: number;
  saving: boolean;
  saveLabel: string;
  onAddValue: (attributeId: number) => void;
  onCancel: () => void;
  onRemoveAll: () => void;
  onRemoveValue: (attributeId: number, index: number) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onValueChange: (attributeId: number, index: number, value: string) => void;
  isRequiredValueMissing: (attributeId: number) => boolean;
}) {
  return (
    <form className="products-attr-edit" onSubmit={onSubmit}>
      {attributes.length === 0 ? (
        <span className="products-empty-attr">No effective attributes.</span>
      ) : (
        attributes.map((attribute) => (
          <ProductAttributeEditRow
            key={attribute.id}
            attribute={attribute}
            dictionaryValues={dictionaryValues[attribute.id] ?? []}
            missing={isRequiredValueMissing(attribute.id)}
            productId={productId}
            saving={saving}
            values={inputs[attribute.id] ?? ['']}
            onAddValue={() => onAddValue(attribute.id)}
            onRemoveValue={(index) => onRemoveValue(attribute.id, index)}
            onValueChange={(index, value) => onValueChange(attribute.id, index, value)}
          />
        ))
      )}
      <div className="products-actions">
        <button
          type="submit"
          className="products-action-button products-action-edit"
          disabled={saving}
        >
          {saveLabel}
        </button>
        {attributes.length > 0 ? (
          <button
            type="button"
            className="products-action-button products-action-delete"
            onClick={onRemoveAll}
            disabled={saving}
          >
            Remove all
          </button>
        ) : null}
        <button
          type="button"
          className="products-action-button"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
