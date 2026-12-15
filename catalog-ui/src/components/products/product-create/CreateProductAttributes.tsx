import type { Attribute, DictionaryValue } from '../../../types';
import { BooleanAttributeField } from '../attribute-fields/BooleanAttributeField';
import { DictionaryAttributeField } from '../attribute-fields/DictionaryAttributeField';
import { NumberAttributeField } from '../attribute-fields/NumberAttributeField';
import { TextAttributeField } from '../attribute-fields/TextAttributeField';

export function CreateProductAttributes({
  attributes,
  dictionaryOptions,
  attributeInputs,
  onValueChange,
  onAddValue,
  onRemoveValue,
}: {
  attributes: Attribute[];
  dictionaryOptions: Record<number, DictionaryValue[]>;
  attributeInputs: Record<number, string[]>;
  onValueChange: (attributeId: number, index: number, value: string) => void;
  onAddValue: (attributeId: number) => void;
  onRemoveValue: (attributeId: number, index: number) => void;
}) {
  if (attributes.length === 0) {
    return null;
  }

  return (
    <div style={{ padding: 12, background: '#f8fafc', borderRadius: 6 }}>
      <strong>Inherited / Effective Attributes:</strong>
      {attributes.map((attribute) => {
        const values = attributeInputs[attribute.id] ?? [''];
        return (
          <div key={attribute.id}>
            {values.map((value, index) => {
              const fieldProps = {
                attribute,
                value,
                onValueChange: (_attributeId: number, newValue: string) =>
                  onValueChange(attribute.id, index, newValue),
              };
              const fieldKey = `${attribute.id}-${index}`;
              let field;

              switch (attribute.dataType) {
                case 'TEXT':
                  field = <TextAttributeField key={fieldKey} {...fieldProps} />;
                  break;
                case 'NUMBER':
                  field = <NumberAttributeField key={fieldKey} {...fieldProps} />;
                  break;
                case 'BOOLEAN':
                  field = <BooleanAttributeField key={fieldKey} {...fieldProps} />;
                  break;
                case 'DICTIONARY':
                  field = (
                    <DictionaryAttributeField
                      key={fieldKey}
                      {...fieldProps}
                      dictionaryValues={dictionaryOptions[attribute.id] || []}
                    />
                  );
                  break;
              }

              return (
                <div key={fieldKey} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {field}
                  {attribute.multiValued && (
                    <button type="button" onClick={() => onRemoveValue(attribute.id, index)}>
                      Remove
                    </button>
                  )}
                </div>
              );
            })}
            {attribute.multiValued && (
              <button type="button" onClick={() => onAddValue(attribute.id)}>
                Add value
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
