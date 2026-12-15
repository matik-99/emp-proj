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
    <tr className="transition-colors hover:bg-zinc-800/45">
      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-zinc-400">
        {attribute.id}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <input
            form={formId}
            aria-label="Attribute code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            required
            disabled={saving}
            className="w-full min-w-32 rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1.5 font-mono text-xs text-zinc-100"
          />
        ) : (
          <code className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-1 font-mono text-xs text-zinc-100">
            {attribute.code}
          </code>
        )}
      </td>
      <td className="px-4 py-3 font-medium text-white">
        {editing ? (
          <input
            form={formId}
            aria-label="Attribute name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            disabled={saving}
            className="w-full min-w-36 rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-100"
          />
        ) : attribute.name}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <select
            form={formId}
            aria-label="Attribute data type"
            value={dataType}
            onChange={(event) => setDataType(event.target.value as Attribute['dataType'])}
            disabled={saving}
            className="rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-100"
          >
            <option value="TEXT">TEXT</option>
            <option value="NUMBER">NUMBER</option>
            <option value="BOOLEAN">BOOLEAN</option>
            <option value="DICTIONARY">DICTIONARY</option>
          </select>
        ) : (
          <span className="inline-flex rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-300">
            {attribute.dataType}
          </span>
        )}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <input
            form={formId}
            type="checkbox"
            aria-label="Required"
            checked={required}
            onChange={(event) => setRequired(event.target.checked)}
            disabled={saving}
            className="size-4 rounded border-zinc-600 bg-zinc-950 accent-indigo-500"
          />
        ) : renderFlag(attribute.required)}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <input
            form={formId}
            type="checkbox"
            aria-label="Multi-valued"
            checked={multiValued}
            onChange={(event) => setMultiValued(event.target.checked)}
            disabled={saving}
            className="size-4 rounded border-zinc-600 bg-zinc-950 accent-indigo-500"
          />
        ) : renderFlag(attribute.multiValued)}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <form
            id={formId}
            className="flex items-center gap-2"
            onSubmit={(event) => void saveAttribute(event)}
          >
            <button
              type="submit"
              disabled={saving || deleting}
              className="rounded-md border border-indigo-400/40 bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              disabled={saving}
              className="rounded-md border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
          </form>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={startEditing}
              disabled={deleting}
              className="rounded-md border border-indigo-400/40 bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => void deleteAttribute()}
              disabled={deleting}
              className="rounded-md border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200 disabled:cursor-not-allowed disabled:opacity-60"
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
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        enabled ? 'bg-emerald-500/10 text-emerald-300' : 'bg-zinc-800 text-zinc-400'
      }`}
    >
      {enabled ? 'Yes' : 'No'}
    </span>
  );
}
