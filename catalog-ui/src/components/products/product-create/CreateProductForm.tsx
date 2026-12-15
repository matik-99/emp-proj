import { useState, type FormEvent } from 'react';
import { api } from '../../../api';
import type { Attribute, Category, DictionaryValue, ProductAttributeInput } from '../../../types';
import { CreateProductFormView } from './CreateProductFormView';

export function CreateProductForm({
  categories,
  onRefresh,
  notify,
  onError,
}: {
  categories: Category[];
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [ean, setEan] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('DRAFT');
  const [effectiveAttrs, setEffectiveAttrs] = useState<Attribute[]>([]);
  const [dictOptions, setDictOptions] = useState<Record<number, DictionaryValue[]>>({});
  const [attrInputs, setAttrInputs] = useState<Record<number, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onCategoryChange = async (catId: string) => {
    setCategoryId(catId);
    setAttrInputs({});
    if (!catId) {
      setEffectiveAttrs([]);
      return;
    }
    try {
      const attrs = await api.getCategoryEffectiveAttributes(catId);
      setEffectiveAttrs(attrs);

      const dictEntries: Record<number, DictionaryValue[]> = {};
      for (const attribute of attrs.filter((item) => item.dataType === 'DICTIONARY')) {
        const page = await api.getDictionaryValues(attribute.id);
        dictEntries[attribute.id] = page.content || [];
      }
      setDictOptions(dictEntries);
    } catch (err) {
      onError(err);
    }
  };

  const setAttrValue = (attributeId: number, index: number, value: string) => {
    setAttrInputs((previous) => {
      const values = [...(previous[attributeId] ?? [''])];
      values[index] = value;
      return { ...previous, [attributeId]: values };
    });
  };

  const addAttrValue = (attributeId: number) => {
    setAttrInputs((previous) => ({
      ...previous,
      [attributeId]: [...(previous[attributeId] ?? ['']), ''],
    }));
  };

  const removeAttrValue = (attributeId: number, index: number) => {
    setAttrInputs((previous) => {
      const values = [...(previous[attributeId] ?? [''])];
      if (values.length === 1) {
        values[0] = '';
      } else {
        values.splice(index, 1);
      }
      return { ...previous, [attributeId]: values };
    });
  };

  const submitProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const attributesPayload: ProductAttributeInput[] = effectiveAttrs.flatMap((attribute) =>
        (attrInputs[attribute.id] ?? [])
          .filter((raw) => raw.trim() !== '')
          .map((raw) => ({
            attributeId: attribute.id,
            valueText: attribute.dataType === 'TEXT' ? raw : null,
            valueNumber: attribute.dataType === 'NUMBER' ? Number(raw) : null,
            valueBoolean: attribute.dataType === 'BOOLEAN' ? raw === 'true' : null,
            dictionaryValueId: attribute.dataType === 'DICTIONARY' ? Number(raw) : null,
          })),
      );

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
      await onRefresh();
    } catch (err) {
      onError(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <CreateProductFormView
      categories={categories}
      ean={ean}
      name={name}
      categoryId={categoryId}
      status={status}
      effectiveAttrs={effectiveAttrs}
      dictOptions={dictOptions}
      attrInputs={attrInputs}
      isSubmitting={isSubmitting}
      onSubmit={submitProduct}
      onEanChange={setEan}
      onNameChange={setName}
      onCategoryChange={onCategoryChange}
      onStatusChange={setStatus}
      onAttrValueChange={setAttrValue}
      onAddAttrValue={addAttrValue}
      onRemoveAttrValue={removeAttrValue}
    />
  );
}
