export type AttributeDataType = 'TEXT' | 'NUMBER' | 'BOOLEAN' | 'DICTIONARY';

export interface Category {
  id: number;
  parentId: number | null;
  name: string;
  path: string;
  fullPath: string;
}

export interface Attribute {
  id: number;
  code: string;
  name: string;
  dataType: AttributeDataType;
  required: boolean;
  multiValued: boolean;
}

export interface DictionaryValue {
  id: number;
  value: string;
}

export interface Page<T> {
  content?: T[] | null;
  totalElements: number;
  number?: number;
  size?: number;
  totalPages?: number;
}

export type ProductSortField = 'name' | 'updatedAt';
export type ProductSortDirection = 'asc' | 'desc';

export interface ProductSort {
  field: ProductSortField;
  direction: ProductSortDirection;
}

export type ProductStatus = 'DRAFT' | 'ACTIVE';
export type ProductStatusFilter = ProductStatus | '';

export interface ProductAttributeInput {
  attributeId: number;
  valueText: string | null;
  valueNumber: number | null;
  valueBoolean: boolean | null;
  dictionaryValueId: number | null;
}

export interface Product {
  id: number;
  ean: string;
  name: string;
  categoryId: number;
  categoryFullPath: string;
  status: string;
  version: number;
  updatedAt: string;
  attributes: unknown;
}

export interface ProductUpdateInput {
  name?: string;
  categoryId?: number;
  status?: string;
  version?: number;
}

export interface ProductAttributeEntry {
  id: number | string;
  attributeName: string;
  valueText?: string | null;
  valueNumber?: number | null;
  valueBoolean?: boolean | null;
  dictionaryValue?: string | null;
  orphaned?: boolean;
}

export interface ProductCreateInput {
  ean: string;
  name: string;
  categoryId: number;
  status: string;
  attributes: ProductAttributeInput[];
}
