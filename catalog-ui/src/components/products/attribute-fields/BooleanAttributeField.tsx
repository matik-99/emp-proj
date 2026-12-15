import type { Attribute } from '../../../types';
import { Field, Label, Select } from '@headlessui/react';

export function BooleanAttributeField({
  attribute,
  value,
  onValueChange,
}: {
  attribute: Attribute;
  value: string;
  onValueChange: (attributeId: number, value: string) => void;
}) {
  return (
    <Field className="space-y-1.5">
      <Label className="block text-sm font-medium text-zinc-200">{attribute.name}</Label>
      <Select
        value={value}
        onChange={(event) => onValueChange(attribute.id, event.target.value)}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 shadow-sm transition data-[focus]:border-indigo-400 data-[focus]:outline-2 data-[focus]:outline-indigo-400/30"
      >
        <option value="">-- unset --</option>
        <option value="true">true</option>
        <option value="false">false</option>
      </Select>
    </Field>
  );
}
