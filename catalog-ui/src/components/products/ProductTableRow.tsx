import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { api } from '../../api';
import type { Category, Product, ProductAttributeEntry } from '../../types';
import { ProductAttributeCell } from './product-attributes/ProductAttributeCell';

export function ProductTableRow({
  product,
  categories,
  onRefresh,
  notify,
  onError,
}: {
  product: Product;
  categories: Category[];
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(product.name);
  const [categoryId, setCategoryId] = useState(String(product.categoryId));
  const [status, setStatus] = useState(product.status);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [missingRequiredAttributes, setMissingRequiredAttributes] = useState(false);
  const attributes = useMemo(
    () => (product.attributes ?? []) as ProductAttributeEntry[],
    [product.attributes],
  );
  const lastUpdated = new Date(product.updatedAt);
  const formattedLastUpdated = Number.isNaN(lastUpdated.getTime())
    ? product.updatedAt
    : new Intl.DateTimeFormat(undefined, {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(lastUpdated);

  useEffect(() => {
    if (!editing) return;

    let active = true;
    void api
      .getCategoryEffectiveAttributes(categoryId)
      .then((effectiveAttributes) => {
        if (!active) return;
        const missing = effectiveAttributes.some((attribute) => {
          if (!attribute.required) return false;
          const existing = attributes.find((item) => item.attributeName === attribute.name);
          return (
            !existing ||
            existing.orphaned ||
            (attribute.dataType === 'TEXT' &&
              (!existing.valueText || existing.valueText.trim() === '')) ||
            (attribute.dataType === 'NUMBER' && existing.valueNumber == null) ||
            (attribute.dataType === 'BOOLEAN' && existing.valueBoolean == null) ||
            (attribute.dataType === 'DICTIONARY' &&
              (!existing.dictionaryValue || existing.dictionaryValue.trim() === ''))
          );
        });
        setMissingRequiredAttributes(missing);
      })
      .catch((err: unknown) => onError(err));

    return () => {
      active = false;
    };
  }, [editing, categoryId, attributes, onError]);

  const startEditing = () => {
    setName(product.name);
    setCategoryId(String(product.categoryId));
    setStatus(product.status);
    setEditing(true);
  };

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const effectiveStatus = status === 'ACTIVE' && missingRequiredAttributes ? 'DRAFT' : status;
      await api.updateProduct(product.id, {
        name,
        categoryId: Number(categoryId),
        status: effectiveStatus,
        version: product.version,
      });
      notify(
        effectiveStatus !== status
          ? 'Product saved as DRAFT because required attributes are missing!'
          : 'Product updated!',
      );
      setEditing(false);
      await onRefresh();
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async () => {
    if (!window.confirm(`Delete product "${product.name}"?`)) return;

    setDeleting(true);
    try {
      await api.deleteProduct(product.id);
      notify('Product deleted!');
      await onRefresh();
    } catch (err) {
      onError(err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <tr className="products-tr">
      <td className="products-td-id">{product.id}</td>
      <td className="products-td-ean">
        <code className="products-ean-code">{product.ean}</code>
      </td>
      <td className="products-td-name">
        {editing ? (
          <input
            className="products-edit-input"
            aria-label="Product name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            disabled={saving}
          />
        ) : (
          product.name
        )}
      </td>
      <td className="products-td-category">
        {editing ? (
          <select
            className="products-edit-select"
            aria-label="Product category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            required
            disabled={saving}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.fullPath}
              </option>
            ))}
          </select>
        ) : (
          product.categoryFullPath
        )}
      </td>
      <td className="products-td-status">
        {editing ? (
          <select
            className="products-edit-select"
            aria-label="Product status"
            value={status}
            onChange={(event) => {
              if (event.target.value === 'ACTIVE' && missingRequiredAttributes) return;
              setStatus(event.target.value);
            }}
            disabled={saving || missingRequiredAttributes}
          >
            <option value="DRAFT">DRAFT</option>
            <option value="ACTIVE" disabled={missingRequiredAttributes}>
              ACTIVE{missingRequiredAttributes ? ' (missing required attributes)' : ''}
            </option>
          </select>
        ) : (
          <span className="products-status-badge">{product.status}</span>
        )}
      </td>
      <td className="products-td-last-updated">{formattedLastUpdated}</td>
      <td className="products-td">
        <ProductAttributeCell
          productId={product.id}
          categoryId={product.categoryId}
          status={product.status}
          version={product.version}
          attributes={attributes}
          onMissingRequiredAttributesChange={setMissingRequiredAttributes}
          onRefresh={onRefresh}
          notify={notify}
          onError={onError}
        />
      </td>
      <td className="products-td">
        {editing ? (
          <form className="products-actions" onSubmit={saveProduct}>
            <button
              type="submit"
              className="products-action-button products-action-edit"
              disabled={saving}
            >
              {saving ? 'Saving…' : missingRequiredAttributes ? 'Save as Draft' : 'Save'}
            </button>
            <button
              type="button"
              className="products-action-button"
              onClick={() => setEditing(false)}
              disabled={saving}
            >
              Cancel
            </button>
          </form>
        ) : (
          <div className="products-actions">
            <button
              type="button"
              className="products-action-button products-action-edit"
              onClick={startEditing}
              disabled={saving || deleting}
            >
              Edit
            </button>
            <button
              type="button"
              className="products-action-button products-action-delete"
              onClick={() => void deleteProduct()}
              disabled={saving || deleting}
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}
