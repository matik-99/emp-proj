import { useState, type FormEvent } from 'react';
import { api } from '../api';
import type {
  Attribute,
  Category,
  DictionaryValue,
  Page,
  Product,
  ProductAttributeInput,
} from '../types';

interface ProductsViewProps {
  categories: Category[];
  productsPage: Page<Product>;
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}

export function ProductsView({
  categories,
  productsPage,
  onRefresh,
  notify,
  onError,
}: ProductsViewProps) {
  const [ean, setEan] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('DRAFT');
  const [effectiveAttrs, setEffectiveAttrs] = useState<Attribute[]>([]);
  const [dictOptions, setDictOptions] = useState<Record<number, DictionaryValue[]>>({});
  const [attrInputs, setAttrInputs] = useState<Record<number, string>>({});

  const onCategoryChange = async (catId: string) => {
    setCategoryId(catId);
    setAttrInputs({});
    if (!catId) {
      setEffectiveAttrs([]);
      return;
    }
    try {
      const attrs = await api.getCategoryEffectiveAttributes(catId);
      setEffectiveAttrs(attrs);

      const dictEntries: Record<number, DictionaryValue[]> = {};
      for (const attribute of attrs.filter((item) => item.dataType === 'DICTIONARY')) {
        const page = await api.getDictionaryValues(attribute.id);
        dictEntries[attribute.id] = page.content || [];
      }
      setDictOptions(dictEntries);
    } catch (err) {
      onError(err);
    }
  };

  const setAttrValue = (attributeId: number, value: string) => {
    setAttrInputs((previous) => ({ ...previous, [attributeId]: value }));
  };

  const submitProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const attributesPayload: ProductAttributeInput[] = effectiveAttrs
        .filter((attribute) => attrInputs[attribute.id] !== undefined && attrInputs[attribute.id] !== '')
        .map((attribute) => {
          const raw = attrInputs[attribute.id];
          return {
            attributeId: attribute.id,
            valueText: attribute.dataType === 'TEXT' ? raw : null,
            valueNumber: attribute.dataType === 'NUMBER' ? Number(raw) : null,
            valueBoolean: attribute.dataType === 'BOOLEAN' ? raw === 'true' : null,
            dictionaryValueId: attribute.dataType === 'DICTIONARY' ? Number(raw) : null,
          };
        });

      await api.createProduct({
        ean,
        name,
        categoryId: Number(categoryId),
        status,
        attributes: attributesPayload,
      });

      setEan('');
      setName('');
      setAttrInputs({});
      notify('Product created!');
      await onRefresh();
    } catch (err) {
      onError(err);
    }
  };

  return (
    <div>
      <h2>Create Product</h2>
      <form onSubmit={submitProduct} style={{ display: 'grid', gap: 10, maxWidth: 500, marginBottom: 24 }}>
        <input placeholder="EAN (e.g. 5901234567890)" value={ean} onChange={(event) => setEan(event.target.value)} required />
        <input placeholder="Product name" value={name} onChange={(event) => setName(event.target.value)} required />
        <select value={categoryId} onChange={(event) => void onCategoryChange(event.target.value)} required>
          <option value="">Select Category</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.fullPath}</option>)}
        </select>
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="DRAFT">DRAFT</option>
          <option value="ACTIVE">ACTIVE (validates required attributes)</option>
        </select>

        {effectiveAttrs.length > 0 && (
          <div style={{ padding: 12, background: '#f8fafc', borderRadius: 6 }}>
            <strong>Inherited / Effective Attributes:</strong>
            {effectiveAttrs.map((attribute) => (
              <div key={attribute.id} style={{ marginTop: 8 }}>
                <label style={{ display: 'block', fontSize: 13 }}>
                  {attribute.name} ({attribute.dataType}) {attribute.required ? '*' : ''}
                </label>
                {attribute.dataType === 'TEXT' && (
                  <input value={attrInputs[attribute.id] || ''} onChange={(event) => setAttrValue(attribute.id, event.target.value)} />
                )}
                {attribute.dataType === 'NUMBER' && (
                  <input type="number" step="any" value={attrInputs[attribute.id] || ''} onChange={(event) => setAttrValue(attribute.id, event.target.value)} />
                )}
                {attribute.dataType === 'BOOLEAN' && (
                  <select value={attrInputs[attribute.id] || ''} onChange={(event) => setAttrValue(attribute.id, event.target.value)}>
                    <option value="">-- unset --</option>
                    <option value="true">true</option>
                    <option value="false">false</option>
                  </select>
                )}
                {attribute.dataType === 'DICTIONARY' && (
                  <select value={attrInputs[attribute.id] || ''} onChange={(event) => setAttrValue(attribute.id, event.target.value)}>
                    <option value="">-- select value --</option>
                    {(dictOptions[attribute.id] || []).map((value) => (
                      <option key={value.id} value={value.id}>{value.value}</option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>
        )}

        <button type="submit" style={{ padding: '8px 16px' }}>Create Product</button>
      </form>

      <h2>Products ({productsPage.totalElements})</h2>
      <table border={1} cellPadding={8} style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>ID</th><th>EAN</th><th>Name</th><th>Category</th><th>Status</th><th>Version</th><th>Attributes</th></tr>
        </thead>
        <tbody>
          {(productsPage.content || []).map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td><code>{product.ean}</code></td>
              <td>{product.name}</td>
              <td>{product.categoryFullPath}</td>
              <td>{product.status}</td>
              <td>{product.version}</td>
              <td><pre style={{ margin: 0, fontSize: 12 }}>{JSON.stringify(product.attributes, null, 2)}</pre></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
