import type { Attribute, DictionaryValue } from '../../../types';

export function DictionaryAttributeField({
  attribute,
  dictionaryValues,
  value,
  onValueChange,
}: {
  attribute: Attribute;
  dictionaryValues: DictionaryValue[];
  value: string;
  onValueChange: (attributeId: number, value: string) => void;
}) {
  return (
    <div style={{ marginTop: 8 }}>
      <label style={{ display: 'block', fontSize: 13 }}>
        {attribute.name} ({attribute.dataType}) {attribute.required ? '*' : ''}
      </label>
      <select value={value} onChange={(event) => onValueChange(attribute.id, event.target.value)}>
        <option value="">-- select value --</option>
        {dictionaryValues.map((dictionaryValue) => (
          <option key={dictionaryValue.id} value={dictionaryValue.id}>{dictionaryValue.value}</option>
        ))}
      </select>
    </div>
  );
}
