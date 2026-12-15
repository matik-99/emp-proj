import type { Attribute, DictionaryValue } from '../../../types';

export function ProductAttributeValueInput({
  attribute,
  dictionaryValues,
  inputId,
  missing,
  saving,
  value,
  onValueChange,
}: {
  attribute: Attribute;
  dictionaryValues: DictionaryValue[];
  inputId: string;
  missing: boolean;
  saving: boolean;
  value: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <>
      <label htmlFor={inputId}>
        {attribute.name} {attribute.required ? '*' : ''}
        {missing ? (
          <span className="products-attr-required-missing"> Required - missing</span>
        ) : null}
      </label>
      {attribute.dataType === 'TEXT' ? (
        <input
          id={inputId}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          disabled={saving}
        />
      ) : null}
      {attribute.dataType === 'NUMBER' ? (
        <input
          id={inputId}
          type="number"
          step="any"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          disabled={saving}
        />
      ) : null}
      {attribute.dataType === 'BOOLEAN' ? (
        <select
          id={inputId}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          disabled={saving}
        >
          <option value="">-- unset --</option>
          <option value="true">true</option>
          <option value="false">false</option>
        </select>
      ) : null}
      {attribute.dataType === 'DICTIONARY' ? (
        <select
          id={inputId}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          disabled={saving}
        >
          <option value="">-- unset --</option>
          {dictionaryValues.map((item) => (
            <option key={item.id} value={item.id}>
              {item.value}
            </option>
          ))}
        </select>
      ) : null}
    </>
  );
}
