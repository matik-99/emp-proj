import type { Attribute } from '../../types';

export function AttributeTableRow({ attribute }: { attribute: Attribute }) {
  return (
    <tr className="transition-colors hover:bg-zinc-800/45">
      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-zinc-400">
        {attribute.id}
      </td>
      <td className="px-4 py-3">
        <code className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-1 font-mono text-xs text-zinc-100">
          {attribute.code}
        </code>
      </td>
      <td className="px-4 py-3 font-medium text-white">{attribute.name}</td>
      <td className="px-4 py-3">
        <span className="inline-flex rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-300">
          {attribute.dataType}
        </span>
      </td>
      <td className="px-4 py-3">{renderFlag(attribute.required)}</td>
      <td className="px-4 py-3">{renderFlag(attribute.multiValued)}</td>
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
