import type { FormEventHandler } from 'react';
import type { Attribute, Category, DictionaryValue } from '../../../types';
import { CreateProductAttributes } from './CreateProductAttributes';

export function CreateProductFormView({
  categories,
  ean,
  name,
  categoryId,
  status,
  effectiveAttrs,
  dictOptions,
  attrInputs,
  onSubmit,
  onEanChange,
  onNameChange,
  onCategoryChange,
  onStatusChange,
  onAttrValueChange,
  onAddAttrValue,
  onRemoveAttrValue,
}: {
  categories: Category[];
  ean: string;
  name: string;
  categoryId: string;
  status: string;
  effectiveAttrs: Attribute[];
  dictOptions: Record<number, DictionaryValue[]>;
  attrInputs: Record<number, string[]>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onEanChange: (value: string) => void;
  onNameChange: (value: string) => void;
  onCategoryChange: (categoryId: string) => void;
  onStatusChange: (value: string) => void;
  onAttrValueChange: (attributeId: number, index: number, value: string) => void;
  onAddAttrValue: (attributeId: number) => void;
  onRemoveAttrValue: (attributeId: number, index: number) => void;
}) {
  return (
    <>
      <h2>Create Product</h2>
      <form
        onSubmit={onSubmit}
        style={{ display: 'grid', gap: 10, maxWidth: 500, marginBottom: 24 }}
      >
        <input
          placeholder="EAN (e.g. 5901234567890)"
          value={ean}
          onChange={(event) => onEanChange(event.target.value)}
          required
        />
        <input
          placeholder="Product name"
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          required
        />
        <select
          value={categoryId}
          onChange={(event) => void onCategoryChange(event.target.value)}
          required
        >
          <option value="">Select Category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.fullPath}
            </option>
          ))}
        </select>
        <select value={status} onChange={(event) => onStatusChange(event.target.value)}>
          <option value="DRAFT">DRAFT</option>
          <option value="ACTIVE">ACTIVE (validates required attributes)</option>
        </select>

        <CreateProductAttributes
          attributes={effectiveAttrs}
          dictionaryOptions={dictOptions}
          attributeInputs={attrInputs}
          onValueChange={onAttrValueChange}
          onAddValue={onAddAttrValue}
          onRemoveValue={onRemoveAttrValue}
        />

        <button type="submit" style={{ padding: '8px 16px' }}>
          Create Product
        </button>
      </form>
    </>
  );
}
