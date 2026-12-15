import { useState, type FormEvent } from 'react';
import { Button, Input } from '@headlessui/react';
import type { DictionaryValue } from '../../types';

const actionClass =
  'rounded-md border px-3 py-2 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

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
    <tr className="border-b border-zinc-800/80 transition-colors last:border-b-0 hover:bg-zinc-800/45">
      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-zinc-400">{item.id}</td>
      <td className="px-4 py-3">
        {editing ? (
          <Input
            form={formId}
            aria-label={`Dictionary value ${item.value}`}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            required
            disabled={saving}
            className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 shadow-sm transition data-[focus]:border-indigo-400 data-[focus]:outline-2 data-[focus]:outline-indigo-400/30"
          />
        ) : (
          item.value
        )}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <form id={formId} onSubmit={submit} className="flex flex-wrap gap-2">
            <Button
              type="submit"
              disabled={saving || deleting}
              className={`${actionClass} border-indigo-400/40 bg-indigo-500 text-white hover:bg-indigo-400 focus-visible:outline-indigo-400`}
            >
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className={`${actionClass} border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 focus-visible:outline-zinc-400`}
            >
              Cancel
            </Button>
          </form>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={startEditing}
              disabled={actionsDisabled}
              className={`${actionClass} border-indigo-400/30 bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20 focus-visible:outline-indigo-400`}
            >
              Edit
            </Button>
            <Button
              type="button"
              onClick={onDelete}
              disabled={actionsDisabled}
              className={`${actionClass} border-red-400/30 bg-red-400/10 text-red-300 hover:bg-red-400/20 focus-visible:outline-red-400`}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        )}
      </td>
    </tr>
  );
}
