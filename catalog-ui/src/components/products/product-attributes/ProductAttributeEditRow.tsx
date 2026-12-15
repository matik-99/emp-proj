import type { Attribute, DictionaryValue } from '../../../types';
import { ProductAttributeValueInput } from './ProductAttributeValueInput';

export function ProductAttributeEditRow({
  attribute,
  dictionaryValues,
  missing,
  productId,
  saving,
  values,
  onAddValue,
  onRemoveValue,
  onValueChange,
}: {
  attribute: Attribute;
  dictionaryValues: DictionaryValue[];
  missing: boolean;
  productId: number;
  saving: boolean;
  values: string[];
  onAddValue: () => void;
  onRemoveValue: (index: number) => void;
  onValueChange: (index: number, value: string) => void;
}) {
  return (
    <div>
      {values.map((value, index) => {
        const inputId = `product-${productId}-attribute-${attribute.id}-${index}`;
        return (
          <div
            className={`products-attr-edit-row${missing ? ' products-attr-missing-required' : ''}`}
            key={inputId}
          >
            <ProductAttributeValueInput
              attribute={attribute}
              dictionaryValues={dictionaryValues}
              inputId={inputId}
              missing={missing}
              saving={saving}
              value={value}
              onValueChange={(newValue) => onValueChange(index, newValue)}
            />
            <button
              type="button"
              className="products-action-button"
              onClick={() => onRemoveValue(index)}
              disabled={saving || (!attribute.multiValued && !value)}
            >
              Remove
            </button>
          </div>
        );
      })}
      {attribute.multiValued ? (
        <button
          type="button"
          className="products-action-button"
          onClick={onAddValue}
          disabled={saving}
        >
          Add value
        </button>
      ) : null}
    </div>
  );
}
