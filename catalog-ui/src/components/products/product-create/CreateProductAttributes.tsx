import type { Attribute, DictionaryValue } from '../../../types';
import { Fieldset, Legend } from '@headlessui/react';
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
    <Fieldset className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-950/50 p-4 sm:p-5">
      <Legend className="px-1 text-sm font-semibold text-zinc-100">
        Inherited / Effective Attributes
      </Legend>
      {attributes.map((attribute) => {
        const values = attributeInputs[attribute.id] ?? [''];
        return (
          <Fieldset
            key={attribute.id}
            className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-900/60 p-4"
          >
            <Legend className="px-1 text-sm font-semibold text-indigo-300">
              {attribute.name}
              {attribute.required ? (
                <>
                  {' '}
                  <span className="text-red-300">Required</span>
                </>
              ) : null}
            </Legend>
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
                <div key={fieldKey} className="flex items-end gap-3">
                  <div className="min-w-0 flex-1">{field}</div>
                  {attribute.multiValued ? (
                    <button
                      type="button"
                      onClick={() => onRemoveValue(attribute.id, index)}
                      className="mb-0.5 rounded-md border border-red-400/30 px-3 py-2 text-xs font-medium text-red-300 transition hover:bg-red-400/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
              );
            })}
            {attribute.multiValued ? (
              <button
                type="button"
                onClick={() => onAddValue(attribute.id)}
                className="rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-indigo-400/50 hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                Add value
              </button>
            ) : null}
          </Fieldset>
        );
      })}
    </Fieldset>
  );
}
