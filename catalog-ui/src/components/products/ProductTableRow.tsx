import type { Product, ProductAttributeEntry } from '../../types';
import { ProductAttributeCell } from './ProductAttributeCell';

export function ProductTableRow({
  product,
}: {
  product: Product;
}) {
  const attributes = (product.attributes ?? []) as ProductAttributeEntry[];

  return (
    <tr className="products-tr">
      <td className="products-td-id">{product.id}</td>
      <td className="products-td-ean">
        <code className="products-ean-code">{product.ean}</code>
      </td>
      <td className="products-td-name">{product.name}</td>
      <td className="products-td-category">{product.categoryFullPath}</td>
      <td className="products-td-status">
        <span className="products-status-badge">{product.status}</span>
      </td>
      <td className="products-td-version">{product.version}</td>
      <td className="products-td">
        <ProductAttributeCell
          attributes={attributes}
        />
      </td>
    </tr>
  );
}
