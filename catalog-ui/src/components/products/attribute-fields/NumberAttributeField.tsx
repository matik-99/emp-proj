import type { Attribute } from '../../../types';

export function NumberAttributeField({ attribute, value, onValueChange }: {
  attribute: Attribute;
  value: string;
  onValueChange: (attributeId: number, value: string) => void;
}) {
  return (
    <div style={{ marginTop: 8 }}>
      <label style={{ display: 'block', fontSize: 13 }}>
        {attribute.name} ({attribute.dataType}) {attribute.required ? '*' : ''}
      </label>
      <input
        type="number"
        step="any"
        value={value}
        onChange={(event) => onValueChange(attribute.id, event.target.value)}
      />
    </div>
  );
}
