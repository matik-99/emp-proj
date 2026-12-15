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
      <h1>Catalog</h1>

      <div className="catalog-tabs" role="tablist" aria-label="Catalog sections">
        {tabs.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            className={`catalog-tab${tab === item ? ' catalog-tab-active' : ''}`}
            onClick={() => {
              if (tab === 'products' && item !== 'products') {
                setProductQuery('');
              }
              setTab(item);
              setError('');
              setMessage('');
            }}
          >
            {item.toUpperCase()}
          </button>
        ))}
        <button
          type="button"
          className="catalog-refresh-button"
          onClick={() => void refreshCatalogData()}
        >
          Refresh Data
        </button>
      </div>

      {error ? (
        <div className="catalog-alert catalog-alert-error" role="alert">
          <strong>Error:</strong> {error}
        </div>
      ) : null}
      {message ? (
        <div className="catalog-alert catalog-alert-success" role="status">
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
