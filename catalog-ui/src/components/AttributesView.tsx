import { useState, type FormEvent } from 'react';
import { api } from '../api';
import type { Attribute, Category, DictionaryValue } from '../types';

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
  const [dictAttrId, setDictAttrId] = useState('');
  const [dictValue, setDictValue] = useState('');
  const [dictItems, setDictItems] = useState<DictionaryValue[]>([]);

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

  const loadDict = async (attributeId: string) => {
    setDictAttrId(attributeId);
    if (!attributeId) {
      setDictItems([]);
      return;
    }
    try {
      const page = await api.getDictionaryValues(attributeId);
      setDictItems(page.content || []);
    } catch (err) {
      onError(err);
    }
  };

  const addDict = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await api.addDictionaryValue(Number(dictAttrId), dictValue);
      setDictValue('');
      notify('Dictionary value added!');
      await loadDict(dictAttrId);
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

      <div>
        <h2>Dictionary Values</h2>
        <select value={dictAttrId} onChange={(event) => void loadDict(event.target.value)}>
          <option value="">Select DICTIONARY Attribute</option>
          {attributes.filter((attribute) => attribute.dataType === 'DICTIONARY').map((attribute) => (
            <option key={attribute.id} value={attribute.id}>{attribute.name} ({attribute.code})</option>
          ))}
        </select>
        {dictAttrId && (
          <div style={{ marginTop: 8 }}>
            <form onSubmit={addDict} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input placeholder="New dictionary value" value={dictValue} onChange={(event) => setDictValue(event.target.value)} required />
              <button type="submit">Add Value</button>
            </form>
            <ul>
              {dictItems.map((item) => <li key={item.id}>{item.value} (id: {item.id})</li>)}
            </ul>
          </div>
        )}
      </div>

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
