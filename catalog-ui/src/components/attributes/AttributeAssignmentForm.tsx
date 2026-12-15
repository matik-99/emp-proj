import { useState, type FormEvent } from 'react';
import {
  Button,
  Description,
  Field,
  Fieldset,
  Label,
  Select,
} from '@headlessui/react';
import { api } from '../../api';
import type { Attribute, Category } from '../../types';

const controlClassName =
  'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 shadow-sm transition data-[focus]:border-indigo-400 data-[focus]:outline-2 data-[focus]:outline-indigo-400/30';

export function AttributeAssignmentForm({
  categories,
  attributes,
  notify,
  onError,
}: {
  categories: Category[];
  attributes: Attribute[];
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [categoryId, setCategoryId] = useState('');
  const [attributeId, setAttributeId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const assignAttribute = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await api.assignAttributeToCategory(Number(categoryId), Number(attributeId));
      notify('Attribute assigned to category!');
    } catch (error) {
      onError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="attributes-section">
      <div>
        <h2 className="attributes-title">Assign Attribute to Category</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Make an attribute available to products in a category.
        </p>
      </div>

      <form
        onSubmit={assignAttribute}
        className="rounded-xl border border-zinc-800 bg-zinc-900/85 p-5 shadow-[0_10px_25px_-5px_rgb(0_0_0_/_0.35)] sm:p-6"
      >
        <Fieldset
          disabled={isSubmitting}
          className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end disabled:opacity-60"
        >
          <Field className="space-y-1.5">
            <Label className="block text-sm font-medium text-zinc-200">Category</Label>
            <Description className="text-xs text-zinc-500">
              Select where this attribute should be available.
            </Description>
            <Select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              required
              className={controlClassName}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.fullPath}
                </option>
              ))}
            </Select>
          </Field>

          <Field className="space-y-1.5">
            <Label className="block text-sm font-medium text-zinc-200">Attribute</Label>
            <Description className="text-xs text-zinc-500">
              Choose the attribute to assign.
            </Description>
            <Select
              value={attributeId}
              onChange={(event) => setAttributeId(event.target.value)}
              required
              className={controlClassName}
            >
              <option value="">Select an attribute</option>
              {attributes.map((attribute) => (
                <option key={attribute.id} value={attribute.id}>
                  {attribute.name} ({attribute.code})
                </option>
              ))}
            </Select>
          </Field>

          <Button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg border border-indigo-400/40 bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition data-[hover]:bg-indigo-400 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60"
          >
            {isSubmitting ? 'Assigning...' : 'Assign Attribute'}
          </Button>
        </Fieldset>
      </form>
    </section>
  );
}
