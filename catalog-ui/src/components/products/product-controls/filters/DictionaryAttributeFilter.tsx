import { useEffect, useState } from 'react';
import { api } from '../../../../api';
import type { Attribute } from '../../../../types';

export function DictionaryAttributeFilter({
  dictionaryAttributeIdFilter,
  onDictionaryAttributeChange,
  onError,
}: {
  dictionaryAttributeIdFilter: number | undefined;
  onDictionaryAttributeChange: (attributeId: number | undefined) => void;
  onError: (error: unknown) => void;
}) {
  const [dictionaryAttributes, setDictionaryAttributes] = useState<Attribute[]>([]);

  useEffect(() => {
    let active = true;
    void api
      .getAttributes()
      .then((attributes) => {
        if (active) {
          setDictionaryAttributes(
            attributes.filter((attribute) => attribute.dataType === 'DICTIONARY'),
          );
        }
      })
      .catch((error: unknown) => {
        if (active) onError(error);
      });
    return () => {
      active = false;
    };
  }, [onError]);

  return (
    <label className="products-filter">
      <span className="products-filter-label">Dictionary attribute</span>
      <select
        className="products-filter-select"
        value={dictionaryAttributeIdFilter ?? ''}
        onChange={(event) => {
          const value = event.target.value;
          if (value === '') {
            onDictionaryAttributeChange(undefined);
            return;
          }
          const attributeId = Number(value);
          if (Number.isSafeInteger(attributeId) && attributeId > 0) {
            onDictionaryAttributeChange(attributeId);
          }
        }}
      >
        <option value="">All dictionary attributes</option>
        {dictionaryAttributes.map((attribute) => (
          <option key={attribute.id} value={attribute.id}>
            {attribute.name}
          </option>
        ))}
      </select>
    </label>
  );
}
