import { useState, type FormEvent } from 'react';
import { Button, Input } from '@headlessui/react';
import type { DictionaryValue } from '../../types';

export function DictionaryValueTableRow({
  item,
  editing,
  saving,
  deleting,
  actionsDisabled,
  onEdit,
  onCancel,
  onSave,
  onDelete,
}: {
  item: DictionaryValue;
  editing: boolean;
  saving: boolean;
  deleting: boolean;
  actionsDisabled: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (value: string) => void;
  onDelete: () => void;
}) {
  const [value, setValue] = useState(item.value);
  const formId = `dictionary-value-form-${item.id}`;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave(value);
  };

  const startEditing = () => {
    setValue(item.value);
    onEdit();
  };

  return (
    <tr className="dictionary-table-row">
      <td className="dictionary-table-id">{item.id}</td>
      <td className="dictionary-table-cell">
        {editing ? (
          <Input
            form={formId}
            aria-label={`Dictionary value ${item.value}`}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            required
            disabled={saving}
            className="dictionary-inline-input"
          />
        ) : (
          item.value
        )}
      </td>
      <td className="dictionary-table-cell">
        {editing ? (
          <form id={formId} onSubmit={submit} className="dictionary-row-actions">
            <Button
              type="submit"
              disabled={saving || deleting}
              className="dictionary-action dictionary-action-save"
            >
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="dictionary-action dictionary-action-cancel"
            >
              Cancel
            </Button>
          </form>
        ) : (
          <div className="dictionary-row-actions">
            <Button
              type="button"
              onClick={startEditing}
              disabled={actionsDisabled}
              className="dictionary-action dictionary-action-edit"
            >
              Edit
            </Button>
            <Button
              type="button"
              onClick={onDelete}
              disabled={actionsDisabled}
              className="dictionary-action dictionary-action-delete"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        )}
      </td>
    </tr>
  );
}
