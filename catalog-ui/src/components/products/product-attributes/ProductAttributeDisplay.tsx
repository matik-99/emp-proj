import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import type { ProductAttributeEntry } from '../../../types';
import { formatAttributeValue } from './productAttributeHelpers';

type AttributeGroup = {
  name: string;
  values: ProductAttributeEntry[];
};

function groupAttributes(attributes: ProductAttributeEntry[]): AttributeGroup[] {
  const groups: AttributeGroup[] = [];

  attributes.forEach((attribute, index) => {
    const name = attribute.attributeName || `Attribute #${index + 1}`;
    const existing = groups.find((group) => group.name === name);
    if (existing) existing.values.push(attribute);
    else groups.push({ name, values: [attribute] });
  });

  return groups;
}

export function ProductAttributeDisplay({
  attributes,
  loading,
  onEdit,
}: {
  attributes: ProductAttributeEntry[];
  loading: boolean;
  onEdit: () => void;
}) {
  const editButton = (
    <button
      type="button"
      className="products-action-button products-action-edit"
      onClick={onEdit}
      disabled={loading}
    >
      {loading ? 'Loading…' : 'Edit attributes'}
    </button>
  );

  if (attributes.length === 0) {
    return (
      <div className="products-attr-box">
        <span className="products-empty-attr">—</span>{' '}
        {editButton}
      </div>
    );
  }

  return (
    <Disclosure>
      {({ open }) => (
        <div className="products-attr-box">
          <DisclosureButton className="products-attr-toggle">
            <span>
              {open ? 'Hide' : 'Show'} ({attributes.length})
            </span>
          </DisclosureButton>
          <DisclosurePanel className="products-attr-panel">
            <ul className="products-attr-list">
              {groupAttributes(attributes).map((group) => (
                <li key={group.name} className="products-attr-item">
                  <div className="products-attr-top">
                    <span className="products-attr-label">{group.name}</span>
                    <span className="products-attr-value">
                      {group.values.map(formatAttributeValue).join(' · ')}
                    </span>
                  </div>
                  <div className="products-attr-meta">
                    {group.values.some((attribute) => attribute.orphaned) && (
                      <span className="products-attr-orphan">orphaned</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div style={{ marginTop: 8 }}>{editButton}</div>
          </DisclosurePanel>
        </div>
      )}
    </Disclosure>
  );
}
