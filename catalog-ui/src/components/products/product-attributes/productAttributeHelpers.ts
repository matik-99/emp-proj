import type { Attribute, ProductAttributeEntry } from '../../../types';

export function formatAttributeValue(attr: ProductAttributeEntry): string {
  if (attr.valueText !== null && attr.valueText !== undefined && attr.valueText !== '') {
    return attr.valueText;
  }
  if (attr.valueNumber !== null && attr.valueNumber !== undefined) {
    return String(attr.valueNumber);
  }
  if (attr.valueBoolean !== null && attr.valueBoolean !== undefined) {
    return attr.valueBoolean ? 'true' : 'false';
  }
  if (
    attr.dictionaryValue !== null &&
    attr.dictionaryValue !== undefined &&
    attr.dictionaryValue !== ''
  ) {
    return attr.dictionaryValue;
  }
  return '—';
}

function hasAttributeValue(attribute: Attribute, entries: ProductAttributeEntry[]): boolean {
  return entries.some((entry) => {
    if (entry.attributeName !== attribute.name || entry.orphaned) return false;

    if (attribute.dataType === 'TEXT') {
      return Boolean(entry.valueText?.trim());
    }
    if (attribute.dataType === 'NUMBER') {
      return entry.valueNumber != null;
    }
    if (attribute.dataType === 'BOOLEAN') {
      return entry.valueBoolean != null;
    }
    return Boolean(entry.dictionaryValue?.trim());
  });
}

export function getRequiredAttributeCompleteness(
  attributes: Attribute[],
  entries: ProductAttributeEntry[],
): { filled: number; total: number } {
  const requiredAttributes = attributes.filter((attribute) => attribute.required);
  return {
    filled: requiredAttributes.filter((attribute) => hasAttributeValue(attribute, entries)).length,
    total: requiredAttributes.length,
  };
}
