import { useState, type FormEvent } from 'react';
import { api } from '../../api';
import type { Attribute } from '../../types';

export function AttributeTableRow({
  attribute,
  onRefresh,
  notify,
  onError,
}: {
  attribute: Attribute;
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [code, setCode] = useState(attribute.code);
  const [name, setName] = useState(attribute.name);
  const [dataType, setDataType] = useState<Attribute['dataType']>(attribute.dataType);
  const [required, setRequired] = useState(attribute.required);
  const [multiValued, setMultiValued] = useState(attribute.multiValued);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const formId = `attribute-form-${attribute.id}`;

  const startEditing = () => {
    setCode(attribute.code);
    setName(attribute.name);
    setDataType(attribute.dataType);
    setRequired(attribute.required);
    setMultiValued(attribute.multiValued);
    setEditing(true);
  };

  const saveAttribute = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.updateAttribute(attribute.id, {
        code,
        name,
        dataType,
        required,
        multiValued,
      });
      notify('Attribute updated!');
      setEditing(false);
      await onRefresh();
    } catch (error) {
      onError(error);
    } finally {
      setSaving(false);
    }
  };

  const deleteAttribute = async () => {
    if (!window.confirm(`Delete attribute "${attribute.name}"?`)) return;

    setDeleting(true);
    try {
      await api.deleteAttribute(attribute.id);
      notify('Attribute deleted!');
      await onRefresh();
    } catch (error) {
      onError(error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <tr className="attributes-row">
      <td className="attributes-cell attributes-cell-id">{attribute.id}</td>
      <td className="attributes-cell">
        {editing ? (
          <input
            form={formId}
            aria-label="Attribute code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            required
            disabled={saving}
            className="attributes-inline-input attributes-inline-code"
          />
        ) : (
          <code className="attributes-code">{attribute.code}</code>
        )}
      </td>
      <td className="attributes-cell attributes-cell-name">
        {editing ? (
          <input
            form={formId}
            aria-label="Attribute name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            disabled={saving}
            className="attributes-inline-input attributes-inline-name"
          />
        ) : (
          attribute.name
        )}
      </td>
      <td className="attributes-cell">
        {editing ? (
          <select
            form={formId}
            aria-label="Attribute data type"
            value={dataType}
            onChange={(event) => setDataType(event.target.value as Attribute['dataType'])}
            disabled={saving}
            className="attributes-inline-select"
          >
            <option value="TEXT">TEXT</option>
            <option value="NUMBER">NUMBER</option>
            <option value="BOOLEAN">BOOLEAN</option>
            <option value="DICTIONARY">DICTIONARY</option>
          </select>
        ) : (
          <span className="attributes-data-type">{attribute.dataType}</span>
        )}
      </td>
      <td className="attributes-cell">
        {editing ? (
          <input
            form={formId}
            type="checkbox"
            aria-label="Required"
            checked={required}
            onChange={(event) => setRequired(event.target.checked)}
            disabled={saving}
            className="attributes-row-checkbox"
          />
        ) : (
          renderFlag(attribute.required)
        )}
      </td>
      <td className="attributes-cell">
        {editing ? (
          <input
            form={formId}
            type="checkbox"
            aria-label="Multi-valued"
            checked={multiValued}
            onChange={(event) => setMultiValued(event.target.checked)}
            disabled={saving}
            className="attributes-row-checkbox"
          />
        ) : (
          renderFlag(attribute.multiValued)
        )}
      </td>
      <td className="attributes-cell">
        {editing ? (
          <form
            id={formId}
            className="attributes-row-actions"
            onSubmit={(event) => void saveAttribute(event)}
          >
            <button
              type="submit"
              disabled={saving || deleting}
              className="attributes-row-action attributes-row-action-primary"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              disabled={saving}
              className="attributes-row-action attributes-row-action-cancel"
            >
              Cancel
            </button>
          </form>
        ) : (
          <div className="attributes-row-actions">
            <button
              type="button"
              onClick={startEditing}
              disabled={deleting}
              className="attributes-row-action attributes-row-action-primary"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => void deleteAttribute()}
              disabled={deleting}
              className="attributes-row-action attributes-row-action-delete"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}

function renderFlag(enabled: boolean) {
  return (
    <span
      className={`attributes-flag ${enabled ? 'attributes-flag-enabled' : 'attributes-flag-disabled'}`}
    >
      {enabled ? 'Yes' : 'No'}
    </span>
  );
}
