import { useState, type FormEvent } from 'react';
import { api } from '../../api';
import type { Attribute, Category, DictionaryValue, ProductAttributeInput } from '../../types';
import { BooleanAttributeField } from './product-attributes/BooleanAttributeField';
import { DictionaryAttributeField } from './product-attributes/DictionaryAttributeField';
import { NumberAttributeField } from './product-attributes/NumberAttributeField';
import { TextAttributeField } from './product-attributes/TextAttributeField';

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
    }
  };

  return (
    <>
      <h2>Create Product</h2>
      <form
        onSubmit={submitProduct}
        style={{ display: 'grid', gap: 10, maxWidth: 500, marginBottom: 24 }}
      >
        <input
          placeholder="EAN (e.g. 5901234567890)"
          value={ean}
          onChange={(event) => setEan(event.target.value)}
          required
        />
        <input
          placeholder="Product name"
          value={name}
          onChange={(event) => setName(event.target.value)}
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
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="DRAFT">DRAFT</option>
          <option value="ACTIVE">ACTIVE (validates required attributes)</option>
        </select>

        {effectiveAttrs.length > 0 && (
          <div style={{ padding: 12, background: '#f8fafc', borderRadius: 6 }}>
            <strong>Inherited / Effective Attributes:</strong>
            {effectiveAttrs.map((attribute) => {
              const values = attrInputs[attribute.id] ?? [''];
              return (
                <div key={attribute.id}>
                  {values.map((value, index) => {
                    const fieldProps = {
                      attribute,
                      value,
                      onValueChange: (_attributeId: number, newValue: string) =>
                        setAttrValue(attribute.id, index, newValue),
                    };
                    const fieldKey = `${attribute.id}-${index}`;
                    let field;

                    switch (attribute.dataType) {
                      case 'TEXT':
                        field = <TextAttributeField key={fieldKey} {...fieldProps} />;
                        break;
                      case 'NUMBER':
                        field = <NumberAttributeField key={fieldKey} {...fieldProps} />;
                        break;
                      case 'BOOLEAN':
                        field = <BooleanAttributeField key={fieldKey} {...fieldProps} />;
                        break;
                      case 'DICTIONARY':
                        field = (
                          <DictionaryAttributeField
                            key={fieldKey}
                            {...fieldProps}
                            dictionaryValues={dictOptions[attribute.id] || []}
                          />
                        );
                        break;
                    }

                    return (
                      <div key={fieldKey} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {field}
                        {attribute.multiValued && (
                          <button
                            type="button"
                            onClick={() => removeAttrValue(attribute.id, index)}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {attribute.multiValued && (
                    <button type="button" onClick={() => addAttrValue(attribute.id)}>
                      Add value
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <button type="submit" style={{ padding: '8px 16px' }}>
          Create Product
        </button>
      </form>
    </>
  );
}
