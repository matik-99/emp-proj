import type { Attribute } from '../../../types';

export function BooleanAttributeField({ attribute, value, onValueChange }: {
  attribute: Attribute;
  value: string;
  onValueChange: (attributeId: number, value: string) => void;
}) {
  return (
    <div style={{ marginTop: 8 }}>
      <label style={{ display: 'block', fontSize: 13 }}>
        {attribute.name} ({attribute.dataType}) {attribute.required ? '*' : ''}
      </label>
      <select value={value} onChange={(event) => onValueChange(attribute.id, event.target.value)}>
        <option value="">-- unset --</option>
        <option value="true">true</option>
        <option value="false">false</option>
      </select>
    </div>
  );
}
