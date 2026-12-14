import { useEffect, useState } from 'react';
import { api } from './api';

export default function App() {
  const [tab, setTab] = useState('categories');
  const [categories, setCategories] = useState([]);
  const [attributes, setAttributes] = useState([]);
  const [productsPage, setProductsPage] = useState({ content: [], totalElements: 0 });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const notify = (msg) => {
    setError('');
    setMessage(msg);
  };

  const handleError = (err) => {
    setMessage('');
    setError(err.message);
  };

  const loadAll = async () => {
    try {
      const [cats, attrs, prods] = await Promise.all([
        api.getCategories(),
        api.getAttributes(),
        api.getProducts(),
      ]);
      setCategories(cats);
      setAttributes(attrs);
      setProductsPage(prods);
    } catch (err) {
      handleError(err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  return (
    <div style={{ maxWidth: 960, margin: '24px auto', fontFamily: 'sans-serif', padding: '0 16px' }}>
      <h1>Catalog API Smoke Test</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['categories', 'attributes', 'products'].map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setError(''); setMessage(''); }}
            style={{
              padding: '8px 16px',
              fontWeight: tab === t ? 'bold' : 'normal',
              background: tab === t ? '#1e293b' : '#e2e8f0',
              color: tab === t ? '#fff' : '#0f172a',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
            }}
          >
            {t.toUpperCase()}
          </button>
        ))}
        <button onClick={loadAll} style={{ marginLeft: 'auto', padding: '8px 12px' }}>
          Refresh Data
        </button>
      </div>

      {error && (
        <div style={{ padding: 12, background: '#fee2e2', color: '#991b1b', borderRadius: 6, marginBottom: 16 }}>
          <strong>Error:</strong> {error}
        </div>
      )}
      {message && (
        <div style={{ padding: 12, background: '#dcfce7', color: '#166534', borderRadius: 6, marginBottom: 16 }}>
          {message}
        </div>
      )}

      {tab === 'categories' && (
        <CategoriesView categories={categories} onCreated={loadAll} notify={notify} onError={handleError} />
      )}
      {tab === 'attributes' && (
        <AttributesView
          categories={categories}
          attributes={attributes}
          onCreated={loadAll}
          notify={notify}
          onError={handleError}
        />
      )}
      {tab === 'products' && (
        <ProductsView
          categories={categories}
          productsPage={productsPage}
          onRefresh={loadAll}
          notify={notify}
          onError={handleError}
        />
      )}
    </div>
  );
}

function CategoriesView({ categories, onCreated, notify, onError }) {
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.createCategory({
        name,
        parentId: parentId ? Number(parentId) : null,
      });
      setName('');
      notify('Category created!');
      onCreated();
    } catch (err) {
      onError(err);
    }
  };

  return (
    <div>
      <h2>Create Category</h2>
      <form onSubmit={submit} style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <input
          placeholder="Category name (e.g. Books)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={{ padding: 8, flex: 1 }}
        />
        <select value={parentId} onChange={(e) => setParentId(e.target.value)} style={{ padding: 8 }}>
          <option value="">-- Root Category --</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.fullPath} (id: {c.id})
            </option>
          ))}
        </select>
        <button type="submit" style={{ padding: '8px 16px' }}>Create</button>
      </form>

      <h2>Categories ({categories.length})</h2>
      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Path</th>
            <th>Full Path</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.name}</td>
              <td><code>{c.path}</code></td>
              <td>{c.fullPath}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AttributesView({ categories, attributes, onCreated, notify, onError }) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [dataType, setDataType] = useState('TEXT');
  const [required, setRequired] = useState(false);
  const [multiValued, setMultiValued] = useState(false);

  const [assignCategoryId, setAssignCategoryId] = useState('');
  const [assignAttributeId, setAssignAttributeId] = useState('');

  const [dictAttrId, setDictAttrId] = useState('');
  const [dictValue, setDictValue] = useState('');
  const [dictItems, setDictItems] = useState([]);

  const createAttr = async (e) => {
    e.preventDefault();
    try {
      await api.createAttribute({ code, name, dataType, required, multiValued });
      setCode('');
      setName('');
      notify('Attribute created!');
      onCreated();
    } catch (err) {
      onError(err);
    }
  };

  const assignAttr = async (e) => {
    e.preventDefault();
    try {
      await api.assignAttributeToCategory(Number(assignCategoryId), Number(assignAttributeId));
      notify('Attribute assigned to category!');
    } catch (err) {
      onError(err);
    }
  };

  const loadDict = async (attrId) => {
    setDictAttrId(attrId);
    if (!attrId) return setDictItems([]);
    try {
      const page = await api.getDictionaryValues(attrId);
      setDictItems(page.content || []);
    } catch (err) {
      onError(err);
    }
  };

  const addDict = async (e) => {
    e.preventDefault();
    try {
      await api.addDictionaryValue(Number(dictAttrId), dictValue);
      setDictValue('');
      notify('Dictionary value added!');
      loadDict(dictAttrId);
    } catch (err) {
      onError(err);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div>
        <h2>Create Attribute</h2>
        <form onSubmit={createAttr} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <input placeholder="code (e.g. color)" value={code} onChange={(e) => setCode(e.target.value)} required />
          <input placeholder="name (e.g. Color)" value={name} onChange={(e) => setName(e.target.value)} required />
          <select value={dataType} onChange={(e) => setDataType(e.target.value)}>
            <option value="TEXT">TEXT</option>
            <option value="NUMBER">NUMBER</option>
            <option value="BOOLEAN">BOOLEAN</option>
            <option value="DICTIONARY">DICTIONARY</option>
          </select>
          <label><input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} /> Required</label>
          <label><input type="checkbox" checked={multiValued} onChange={(e) => setMultiValued(e.target.checked)} /> Multi-valued</label>
          <button type="submit">Create</button>
        </form>
      </div>

      <div>
        <h2>Assign Attribute to Category</h2>
        <form onSubmit={assignAttr} style={{ display: 'flex', gap: 8 }}>
          <select value={assignCategoryId} onChange={(e) => setAssignCategoryId(e.target.value)} required>
            <option value="">Select Category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.fullPath}</option>)}
          </select>
          <select value={assignAttributeId} onChange={(e) => setAssignAttributeId(e.target.value)} required>
            <option value="">Select Attribute</option>
            {attributes.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.code})</option>)}
          </select>
          <button type="submit">Assign</button>
        </form>
      </div>

      <div>
        <h2>Dictionary Values</h2>
        <select value={dictAttrId} onChange={(e) => loadDict(e.target.value)}>
          <option value="">Select DICTIONARY Attribute</option>
          {attributes.filter((a) => a.dataType === 'DICTIONARY').map((a) => (
            <option key={a.id} value={a.id}>{a.name} ({a.code})</option>
          ))}
        </select>
        {dictAttrId && (
          <div style={{ marginTop: 8 }}>
            <form onSubmit={addDict} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input placeholder="New dictionary value" value={dictValue} onChange={(e) => setDictValue(e.target.value)} required />
              <button type="submit">Add Value</button>
            </form>
            <ul>
              {dictItems.map((d) => <li key={d.id}>{d.value} (id: {d.id})</li>)}
            </ul>
          </div>
        )}
      </div>

      <div>
        <h2>All Attributes ({attributes.length})</h2>
        <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr><th>ID</th><th>Code</th><th>Name</th><th>Type</th><th>Required</th><th>Multi</th></tr>
          </thead>
          <tbody>
            {attributes.map((a) => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td><code>{a.code}</code></td>
                <td>{a.name}</td>
                <td>{a.dataType}</td>
                <td>{String(a.required)}</td>
                <td>{String(a.multiValued)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ProductsView({ categories, productsPage, onRefresh, notify, onError }) {
  const [ean, setEan] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('DRAFT');
  const [effectiveAttrs, setEffectiveAttrs] = useState([]);
  const [dictOptions, setDictOptions] = useState({});
  const [attrInputs, setAttrInputs] = useState({});

  const onCategoryChange = async (catId) => {
    setCategoryId(catId);
    setAttrInputs({});
    if (!catId) {
      setEffectiveAttrs([]);
      return;
    }
    try {
      const attrs = await api.getCategoryEffectiveAttributes(catId);
      setEffectiveAttrs(attrs);

      const dictEntries = {};
      for (const a of attrs.filter((x) => x.dataType === 'DICTIONARY')) {
        const page = await api.getDictionaryValues(a.id);
        dictEntries[a.id] = page.content || [];
      }
      setDictOptions(dictEntries);
    } catch (err) {
      onError(err);
    }
  };

  const setAttrValue = (attrId, val) => {
    setAttrInputs((prev) => ({ ...prev, [attrId]: val }));
  };

  const submitProduct = async (e) => {
    e.preventDefault();
    try {
      const attributesPayload = effectiveAttrs
        .filter((a) => attrInputs[a.id] !== undefined && attrInputs[a.id] !== '')
        .map((a) => {
          const raw = attrInputs[a.id];
          return {
            attributeId: a.id,
            valueText: a.dataType === 'TEXT' ? String(raw) : null,
            valueNumber: a.dataType === 'NUMBER' ? Number(raw) : null,
            valueBoolean: a.dataType === 'BOOLEAN' ? raw === 'true' : null,
            dictionaryValueId: a.dataType === 'DICTIONARY' ? Number(raw) : null,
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
      onRefresh();
    } catch (err) {
      onError(err);
    }
  };

  return (
    <div>
      <h2>Create Product</h2>
      <form onSubmit={submitProduct} style={{ display: 'grid', gap: 10, maxWidth: 500, marginBottom: 24 }}>
        <input placeholder="EAN (e.g. 5901234567890)" value={ean} onChange={(e) => setEan(e.target.value)} required />
        <input placeholder="Product name" value={name} onChange={(e) => setName(e.target.value)} required />
        <select value={categoryId} onChange={(e) => onCategoryChange(e.target.value)} required>
          <option value="">Select Category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.fullPath}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="DRAFT">DRAFT</option>
          <option value="ACTIVE">ACTIVE (validates required attributes)</option>
        </select>

        {effectiveAttrs.length > 0 && (
          <div style={{ padding: 12, background: '#f8fafc', borderRadius: 6 }}>
            <strong>Inherited / Effective Attributes:</strong>
            {effectiveAttrs.map((a) => (
              <div key={a.id} style={{ marginTop: 8 }}>
                <label style={{ display: 'block', fontSize: 13 }}>
                  {a.name} ({a.dataType}) {a.required ? '*' : ''}
                </label>
                {a.dataType === 'TEXT' && (
                  <input value={attrInputs[a.id] || ''} onChange={(e) => setAttrValue(a.id, e.target.value)} />
                )}
                {a.dataType === 'NUMBER' && (
                  <input type="number" step="any" value={attrInputs[a.id] || ''} onChange={(e) => setAttrValue(a.id, e.target.value)} />
                )}
                {a.dataType === 'BOOLEAN' && (
                  <select value={attrInputs[a.id] || ''} onChange={(e) => setAttrValue(a.id, e.target.value)}>
                    <option value="">-- unset --</option>
                    <option value="true">true</option>
                    <option value="false">false</option>
                  </select>
                )}
                {a.dataType === 'DICTIONARY' && (
                  <select value={attrInputs[a.id] || ''} onChange={(e) => setAttrValue(a.id, e.target.value)}>
                    <option value="">-- select value --</option>
                    {(dictOptions[a.id] || []).map((dv) => (
                      <option key={dv.id} value={dv.id}>{dv.value}</option>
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
      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>EAN</th>
            <th>Name</th>
            <th>Category</th>
            <th>Status</th>
            <th>Version</th>
            <th>Attributes</th>
          </tr>
        </thead>
        <tbody>
          {(productsPage.content || []).map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td><code>{p.ean}</code></td>
              <td>{p.name}</td>
              <td>{p.categoryFullPath}</td>
              <td>{p.status}</td>
              <td>{p.version}</td>
              <td>
                <pre style={{ margin: 0, fontSize: 12 }}>{JSON.stringify(p.attributes, null, 2)}</pre>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}