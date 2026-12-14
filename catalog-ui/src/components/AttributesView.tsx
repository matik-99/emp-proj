import { useState, type FormEvent } from 'react';
import { api } from '../api';
import { DictionaryValuesView } from './DictionaryValuesView';
import type { Attribute, Category } from '../types';

interface AttributesViewProps {
  categories: Category[];
  attributes: Attribute[];
  onCreated: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}

export function AttributesView({
  categories,
  attributes,
  onCreated,
  notify,
  onError,
}: AttributesViewProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [dataType, setDataType] = useState<Attribute['dataType']>('TEXT');
  const [required, setRequired] = useState(false);
  const [multiValued, setMultiValued] = useState(false);
  const [assignCategoryId, setAssignCategoryId] = useState('');
  const [assignAttributeId, setAssignAttributeId] = useState('');

  const createAttr = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await api.createAttribute({ code, name, dataType, required, multiValued });
      setCode('');
      setName('');
      notify('Attribute created!');
      await onCreated();
    } catch (err) {
      onError(err);
    }
  };

  const assignAttr = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await api.assignAttributeToCategory(Number(assignCategoryId), Number(assignAttributeId));
      notify('Attribute assigned to category!');
    } catch (err) {
      onError(err);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div>
        <h2>Create Attribute</h2>
        <form onSubmit={createAttr} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <input placeholder="code (e.g. color)" value={code} onChange={(event) => setCode(event.target.value)} required />
          <input placeholder="name (e.g. Color)" value={name} onChange={(event) => setName(event.target.value)} required />
          <select value={dataType} onChange={(event) => setDataType(event.target.value as Attribute['dataType'])}>
            <option value="TEXT">TEXT</option>
            <option value="NUMBER">NUMBER</option>
            <option value="BOOLEAN">BOOLEAN</option>
            <option value="DICTIONARY">DICTIONARY</option>
          </select>
          <label><input type="checkbox" checked={required} onChange={(event) => setRequired(event.target.checked)} /> Required</label>
          <label><input type="checkbox" checked={multiValued} onChange={(event) => setMultiValued(event.target.checked)} /> Multi-valued</label>
          <button type="submit">Create</button>
        </form>
      </div>

      <div>
        <h2>Assign Attribute to Category</h2>
        <form onSubmit={assignAttr} style={{ display: 'flex', gap: 8 }}>
          <select value={assignCategoryId} onChange={(event) => setAssignCategoryId(event.target.value)} required>
            <option value="">Select Category</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.fullPath}</option>)}
          </select>
          <select value={assignAttributeId} onChange={(event) => setAssignAttributeId(event.target.value)} required>
            <option value="">Select Attribute</option>
            {attributes.map((attribute) => <option key={attribute.id} value={attribute.id}>{attribute.name} ({attribute.code})</option>)}
          </select>
          <button type="submit">Assign</button>
        </form>
      </div>

      <DictionaryValuesView attributes={attributes} notify={notify} onError={onError} />

      <div>
        <h2>All Attributes ({attributes.length})</h2>
        <table border={1} cellPadding={8} style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr><th>ID</th><th>Code</th><th>Name</th><th>Type</th><th>Required</th><th>Multi</th></tr>
          </thead>
          <tbody>
            {attributes.map((attribute) => (
              <tr key={attribute.id}>
                <td>{attribute.id}</td>
                <td><code>{attribute.code}</code></td>
                <td>{attribute.name}</td>
                <td>{attribute.dataType}</td>
                <td>{String(attribute.required)}</td>
                <td>{String(attribute.multiValued)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
