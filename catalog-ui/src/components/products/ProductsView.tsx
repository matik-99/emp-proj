import type {
  Category,
  Page,
  Product,
} from '../../types';
import { CreateProductForm } from './product-create/CreateProductForm';
import { ProductsTable } from './ProductsTable';
import '../../styles/products-view.css';

export function ProductsView({
  categories,
  productsPage,
  onRefresh,
  notify,
  onError,
}: {
  categories: Category[];
  productsPage: Page<Product>;
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  return (
    <div className="products-page">
      <CreateProductForm
        categories={categories}
        onRefresh={onRefresh}
        notify={notify}
        onError={onError}
      />

      <ProductsTable
        productsPage={productsPage}
        categories={categories}
        onRefresh={onRefresh}
        notify={notify}
        onError={onError}
      />
    </div>
  );
}