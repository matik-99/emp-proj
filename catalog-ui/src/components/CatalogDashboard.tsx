import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import type { Attribute, Category, Page, Product } from '../types';
import { AttributesView } from './attributes/AttributesView';
import { CategoriesView } from './categories/CategoriesView';
import { DictionaryValuesView } from './dictionary-values/DictionaryValuesView';
import { ProductsView } from './products/ProductsView';

type Tab = 'categories' | 'attributes' | 'dictionary' | 'products';

function fetchCatalogData(productQuery = '') {
  return Promise.all([
    api.getCategories(),
    api.getAttributes(),
    api.getProducts({ q: productQuery }),
  ]);
}

export default function CatalogDashboard() {
  const [tab, setTab] = useState<Tab>('categories');
  const [categories, setCategories] = useState<Category[]>([]);
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [productsPage, setProductsPage] = useState<Page<Product>>({
    content: [],
    totalElements: 0,
  });
  const [productQuery, setProductQuery] = useState('');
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

  const setCatalogData = useCallback(([cats, attrs, prods]: [Category[], Attribute[], Page<Product>]) => {
    setCategories(cats);
    setAttributes(attrs);
    setProductsPage(prods);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      setCatalogData(await fetchCatalogData(productQuery));
    } catch (err) {
      handleError(err);
    }
  }, [handleError, productQuery, setCatalogData]);

  const searchProducts = useCallback(async (query: string) => {
    const normalizedQuery = query.trim();
    setProductQuery(normalizedQuery);
    try {
      setProductsPage(await api.getProducts({ q: normalizedQuery }));
    } catch (err) {
      handleError(err);
    }
  }, [handleError]);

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
    <div style={{ maxWidth: 960, margin: '24px auto', fontFamily: 'sans-serif', padding: '0 16px' }}>
      <h1>Catalog API Smoke Test</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {tabs.map((item) => (
          <button
            key={item}
            onClick={() => {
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
        <button onClick={() => void loadAll()} style={{ marginLeft: 'auto', padding: '8px 12px' }}>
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
      {tab === 'dictionary' && (
        <DictionaryValuesView attributes={attributes} notify={notify} onError={handleError} />
      )}
      {tab === 'products' && (
        <ProductsView
          categories={categories}
          productsPage={productsPage}
          onSearch={searchProducts}
          onRefresh={loadAll}
          notify={notify}
          onError={handleError}
        />
      )}
    </div>
  );
}
