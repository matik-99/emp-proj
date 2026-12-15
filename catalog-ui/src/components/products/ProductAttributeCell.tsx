import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import type { ProductAttributeEntry } from '../../types';
import { formatAttributeValue } from './productAttributeHelpers';

export function ProductAttributeCell({
  attributes,
}: {
  attributes: ProductAttributeEntry[];
}) {
  if (attributes.length === 0) {
    return <span className="products-empty-attr">—</span>;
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
              {attributes.map((attr, index) => (
                <li
                  key={index}
                  className="products-attr-item"
                >
                  <div className="products-attr-top">
                    <span className="products-attr-label">
                      {attr.attributeName || `Attribute #${index + 1}`}
                    </span>
                    <span className="products-attr-value">
                      {formatAttributeValue(attr)}
                    </span>
                  </div>
                  <div className="products-attr-meta">
                    {attr.orphaned && (
                      <span className="products-attr-orphan">orphaned</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </DisclosurePanel>
        </div>
      )}
    </Disclosure>
  );
}
