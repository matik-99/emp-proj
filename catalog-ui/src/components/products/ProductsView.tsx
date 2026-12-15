import { useCallback, useEffect, useState } from 'react';
import type {
  Category,
  Page,
  Product,
  ProductSort,
  ProductSortField,
  ProductStatusFilter,
} from '../../types';
import {
  DEFAULT_PRODUCT_SORT,
  fetchProductsPage,
  PRODUCTS_PAGE_SIZE,
} from './productPageHelpers';
import { CreateProductForm } from './product-create/CreateProductForm';
import { ProductsTable } from './ProductsTable';
import '../../styles/products-view.css';

export function ProductsView({
  categories,
  productQuery,
  onProductQueryChange,
  refreshToken,
  visible,
  notify,
  onError,
}: {
  categories: Category[];
  productQuery: string;
  onProductQueryChange: (query: string) => void;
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
  const [pageNumber, setPageNumber] = useState(0);
  const [sort, setSort] = useState<ProductSort>(DEFAULT_PRODUCT_SORT);
  const [statusFilter, setStatusFilter] = useState<ProductStatusFilter>('');
  const [categoryIdFilter, setCategoryIdFilter] = useState<number | undefined>();
  const [dictionaryAttributeIdFilter, setDictionaryAttributeIdFilter] = useState<
    number | undefined
  >();
  const [dictionaryValueIdFilter, setDictionaryValueIdFilter] = useState<number | undefined>();
  const [searchVersion, setSearchVersion] = useState(0);

  useEffect(() => {
    let active = true;
    void fetchProductsPage(
      productQuery,
      pageNumber,
      sort,
      statusFilter || undefined,
      categoryIdFilter,
      dictionaryAttributeIdFilter,
      dictionaryValueIdFilter,
    )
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
  }, [
    categoryIdFilter,
    dictionaryAttributeIdFilter,
    dictionaryValueIdFilter,
    onError,
    pageNumber,
    productQuery,
    refreshToken,
    searchVersion,
    sort,
    statusFilter,
  ]);

  const searchProducts = useCallback((query: string) => {
    onProductQueryChange(query.trim());
    setPageNumber(0);
    setSearchVersion((version) => version + 1);
    return Promise.resolve();
  }, [onProductQueryChange]);

  const changeProductsPage = useCallback((page: number) => {
    setPageNumber(page);
    return Promise.resolve();
  }, []);

  const changeProductSort = useCallback((field: ProductSortField) => {
    setSort((currentSort) => ({
      field,
      direction: currentSort.field === field
        ? currentSort.direction === 'asc' ? 'desc' : 'asc'
        : field === 'name' ? 'asc' : 'desc',
    }));
    setPageNumber(0);
  }, []);

  const changeProductStatus = useCallback((status: ProductStatusFilter) => {
    setStatusFilter(status);
    setPageNumber(0);
  }, []);

  const changeProductCategory = useCallback((categoryId: number | undefined) => {
    setCategoryIdFilter(categoryId);
    setPageNumber(0);
  }, []);

  const changeDictionaryAttribute = useCallback((attributeId: number | undefined) => {
    setDictionaryAttributeIdFilter(attributeId);
    setDictionaryValueIdFilter(undefined);
    setPageNumber(0);
  }, []);

  const changeDictionaryValue = useCallback((dictionaryValueId: number | undefined) => {
    setDictionaryValueIdFilter(dictionaryValueId);
    setPageNumber(0);
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      const page = await fetchProductsPage(
        productQuery,
        pageNumber,
        sort,
        statusFilter || undefined,
        categoryIdFilter,
        dictionaryAttributeIdFilter,
        dictionaryValueIdFilter,
      );
      setProductsPage(page);
      if (page.number !== pageNumber) {
        setPageNumber(page.number ?? 0);
      }
    } catch (error) {
      onError(error);
    }
  }, [
    categoryIdFilter,
    dictionaryAttributeIdFilter,
    dictionaryValueIdFilter,
    onError,
    pageNumber,
    productQuery,
    sort,
    statusFilter,
  ]);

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
        sort={sort}
        onSortChange={changeProductSort}
        statusFilter={statusFilter}
        onStatusChange={changeProductStatus}
        categoryIdFilter={categoryIdFilter}
        onCategoryChange={changeProductCategory}
        dictionaryAttributeIdFilter={dictionaryAttributeIdFilter}
        onDictionaryAttributeChange={changeDictionaryAttribute}
        dictionaryValueIdFilter={dictionaryValueIdFilter}
        onDictionaryValueChange={changeDictionaryValue}
        onRefresh={refreshProducts}
        notify={notify}
        onError={onError}
      />
    </div>
  );
}
