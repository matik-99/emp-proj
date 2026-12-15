import type { ProductAttributeEntry } from '../../../types';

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
