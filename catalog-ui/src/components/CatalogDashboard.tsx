import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import type { Attribute, Category } from '../types';
import { AttributesView } from './attributes/AttributesView';
import { CategoriesView } from './categories/CategoriesView';
import { DictionaryValuesView } from './dictionary-values/DictionaryValuesView';
import { ProductsView } from './products/ProductsView';

type Tab = 'categories' | 'attributes' | 'dictionary' | 'products';

function fetchCatalogData() {
  return Promise.all([api.getCategories(), api.getAttributes()]);
}

export default function CatalogDashboard() {
  const [tab, setTab] = useState<Tab>('categories');
  const [categories, setCategories] = useState<Category[]>([]);
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [productQuery, setProductQuery] = useState('');
  const [productsRefreshToken, setProductsRefreshToken] = useState(0);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const notify = (msg: string) => {
    setError('');
    setMessage(msg);
  };

  const handleError = useCallback((err: unknown) => {
    setMessage('');
    setError(err instanceof Error ? err.message : String(err));
  }, []);

  const setCatalogData = useCallback(([cats, attrs]: [Category[], Attribute[]]) => {
    setCategories(cats);
    setAttributes(attrs);
  }, []);

  const refreshCatalogData = useCallback(async () => {
    try {
      setCatalogData(await fetchCatalogData());
      setProductsRefreshToken((token) => token + 1);
    } catch (err) {
      handleError(err);
    }
  }, [handleError, setCatalogData]);

  useEffect(() => {
    let active = true;
    void fetchCatalogData()
      .then((data) => {
        if (active) setCatalogData(data);
      })
      .catch((err: unknown) => {
        if (active) handleError(err);
      });
    return () => {
      active = false;
    };
  }, [handleError, setCatalogData]);

  const tabs: Tab[] = ['categories', 'attributes', 'dictionary', 'products'];

  return (
    <div className="catalog-dashboard">
      <h1>Catalog API Smoke Test</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {tabs.map((item) => (
          <button
            key={item}
            onClick={() => {
              if (tab === 'products' && item !== 'products') {
                setProductQuery('');
              }
              setTab(item);
              setError('');
              setMessage('');
            }}
            style={{
              padding: '8px 16px',
              fontWeight: tab === item ? 'bold' : 'normal',
              background: tab === item ? '#1e293b' : '#e2e8f0',
              color: tab === item ? '#fff' : '#0f172a',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
            }}
          >
            {item.toUpperCase()}
          </button>
        ))}
        <button
          onClick={() => void refreshCatalogData()}
          style={{ marginLeft: 'auto', padding: '8px 12px' }}
        >
          Refresh Data
        </button>
      </div>

      {error ? (
        <div
          style={{
            padding: 12,
            background: '#fee2e2',
            color: '#991b1b',
            borderRadius: 6,
            marginBottom: 16,
          }}
        >
          <strong>Error:</strong> {error}
        </div>
      ) : null}
      {message ? (
        <div
          style={{
            padding: 12,
            background: '#dcfce7',
            color: '#166534',
            borderRadius: 6,
            marginBottom: 16,
          }}
        >
          {message}
        </div>
      ) : null}

      {tab === 'categories' ? (
        <CategoriesView
          categories={categories}
          onCreated={refreshCatalogData}
          notify={notify}
          onError={handleError}
        />
      ) : null}
      {tab === 'attributes' ? (
        <AttributesView
          categories={categories}
          attributes={attributes}
          onCreated={refreshCatalogData}
          notify={notify}
          onError={handleError}
        />
      ) : null}
      {tab === 'dictionary' ? (
        <DictionaryValuesView attributes={attributes} notify={notify} onError={handleError} />
      ) : null}
      <ProductsView
        categories={categories}
        productQuery={productQuery}
        onProductQueryChange={setProductQuery}
        refreshToken={productsRefreshToken}
        visible={tab === 'products'}
        notify={notify}
        onError={handleError}
      />
    </div>
  );
}
