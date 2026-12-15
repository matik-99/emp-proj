import { useCallback, useEffect, useState } from 'react';
import type {
  Category,
  Page,
  Product,
} from '../../types';
import { fetchProductsPage, PRODUCTS_PAGE_SIZE } from './productPageHelpers';
import { CreateProductForm } from './product-create/CreateProductForm';
import { ProductsTable } from './ProductsTable';
import '../../styles/products-view.css';

export function ProductsView({
  categories,
  refreshToken,
  visible,
  notify,
  onError,
}: {
  categories: Category[];
  refreshToken: number;
  visible: boolean;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [productsPage, setProductsPage] = useState<Page<Product>>({
    content: [],
    totalElements: 0,
    number: 0,
    size: PRODUCTS_PAGE_SIZE,
    totalPages: 0,
  });
  const [productQuery, setProductQuery] = useState('');
  const [pageNumber, setPageNumber] = useState(0);
  const [searchVersion, setSearchVersion] = useState(0);

  useEffect(() => {
    let active = true;
    void fetchProductsPage(productQuery, pageNumber)
      .then((page) => {
        if (!active) return;
        setProductsPage(page);
        if (page.number !== pageNumber) {
          setPageNumber(page.number ?? 0);
        }
      })
      .catch((error: unknown) => {
        if (active) onError(error);
      });
    return () => {
      active = false;
    };
  }, [onError, pageNumber, productQuery, refreshToken, searchVersion]);

  const searchProducts = useCallback((query: string) => {
    setProductQuery(query.trim());
    setPageNumber(0);
    setSearchVersion((version) => version + 1);
    return Promise.resolve();
  }, []);

  const changeProductsPage = useCallback((page: number) => {
    setPageNumber(page);
    return Promise.resolve();
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      const page = await fetchProductsPage(productQuery, pageNumber);
      setProductsPage(page);
      if (page.number !== pageNumber) {
        setPageNumber(page.number ?? 0);
      }
    } catch (error) {
      onError(error);
    }
  }, [onError, pageNumber, productQuery]);

  if (!visible) return null;

  return (
    <div className="products-page">
      <CreateProductForm
        categories={categories}
        onRefresh={refreshProducts}
        notify={notify}
        onError={onError}
      />

      <ProductsTable
        productsPage={productsPage}
        categories={categories}
        onSearch={searchProducts}
        onPageChange={changeProductsPage}
        onRefresh={refreshProducts}
        notify={notify}
        onError={onError}
      />
    </div>
  );
}