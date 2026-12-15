import type { FormEventHandler } from 'react';
import { useState } from 'react';
import {
  Button,
  Description,
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
  Field,
  Fieldset,
  Input,
  Label,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  Select,
} from '@headlessui/react';
import type { Attribute, Category, DictionaryValue } from '../../../types';
import { sortCategories } from '../../categories/categoryHelpers';
import { CreateProductAttributes } from './CreateProductAttributes';

const controlClassName =
  'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 shadow-sm transition data-[focus]:border-indigo-400 data-[focus]:outline-2 data-[focus]:outline-indigo-400/30';

export function CreateProductFormView({
  categories,
  ean,
  name,
  categoryId,
  status,
  effectiveAttrs,
  dictOptions,
  attrInputs,
  isSubmitting,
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
  isSubmitting: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onEanChange: (value: string) => void;
  onNameChange: (value: string) => void;
  onCategoryChange: (categoryId: string) => void;
  onStatusChange: (value: string) => void;
  onAttrValueChange: (attributeId: number, index: number, value: string) => void;
  onAddAttrValue: (attributeId: number) => void;
  onRemoveAttrValue: (attributeId: number, index: number) => void;
}) {
  const sortedCategories = sortCategories(categories);
  const selectedCategory = categories.find((category) => String(category.id) === categoryId);
  const [categoryError, setCategoryError] = useState(false);

  const handleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    if (!categoryId) {
      event.preventDefault();
      setCategoryError(true);
      return;
    }
    setCategoryError(false);
    onSubmit(event);
  };

  return (
    <Disclosure>
      {({ open }) => (
        <section className="products-section">
          <div className="products-header">
            <div>
              <h2 className="products-title">Create Product</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Add product details and configure its category attributes.
              </p>
            </div>
            <DisclosureButton className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-indigo-400/40 bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition data-[hover]:bg-indigo-400 data-[focus]:outline-2 data-[focus]:outline-offset-2 data-[focus]:outline-indigo-300">
              {open ? 'Hide form' : 'Add product'}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={`size-4 transition-transform ${open ? 'rotate-45' : ''}`}
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </DisclosureButton>
          </div>

          <DisclosurePanel className="rounded-xl border border-zinc-800 bg-zinc-900/85 p-5 shadow-[0_10px_25px_-5px_rgb(0_0_0_/_0.35)] sm:p-6">
            <form onSubmit={handleSubmit}>
              <Fieldset disabled={isSubmitting} className="space-y-5 disabled:opacity-60">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field className="space-y-1.5">
                    <Label className="block text-sm font-medium text-zinc-200">EAN</Label>
                    <Description className="text-xs text-zinc-500">
                      Enter the product&apos;s barcode number.
                    </Description>
                    <Input
                      value={ean}
                      onChange={(event) => onEanChange(event.target.value)}
                      placeholder="e.g. 5901234567890"
                      required
                      className={controlClassName}
                    />
                  </Field>

                  <Field className="space-y-1.5">
                    <Label className="block text-sm font-medium text-zinc-200">Product name</Label>
                    <Description className="text-xs text-zinc-500">
                      Use the name customers will recognize.
                    </Description>
                    <Input
                      value={name}
                      onChange={(event) => onNameChange(event.target.value)}
                      placeholder="e.g. Organic whole milk"
                      required
                      className={controlClassName}
                    />
                  </Field>

                  <Field className="space-y-1.5">
                    <Label className="block text-sm font-medium text-zinc-200">Category</Label>
                    <Description className="text-xs text-zinc-500">
                      Determines which attributes are available.
                    </Description>
                    <Listbox
                      value={categoryId}
                      onChange={(value) => {
                        setCategoryError(false);
                        void onCategoryChange(value);
                      }}
                      name="category"
                    >
                      <div className="relative">
                        <ListboxButton
                          aria-required="true"
                          aria-invalid={categoryError}
                          className={`${controlClassName} cursor-pointer text-left`}
                        >
                          <span className={selectedCategory ? 'text-zinc-100' : 'text-zinc-500'}>
                            {selectedCategory?.fullPath ?? 'Select a category'}
                          </span>
                          <span
                            aria-hidden="true"
                            className="float-right mt-1 size-2 rotate-45 border-b border-r border-zinc-400"
                          />
                        </ListboxButton>
                        <ListboxOptions
                          anchor="bottom start"
                          className="z-10 mt-2 max-h-60 w-[var(--button-width)] overflow-auto rounded-lg border border-zinc-700 bg-zinc-900 p-1 shadow-xl focus:outline-none"
                        >
                          <ListboxOption
                            value=""
                            className="cursor-pointer rounded-md px-3 py-2 text-sm text-zinc-400 data-[focus]:bg-zinc-800"
                          >
                            Select a category
                          </ListboxOption>
                          {sortedCategories.map((category) => (
                            <ListboxOption
                              key={category.id}
                              value={String(category.id)}
                              className="cursor-pointer rounded-md px-3 py-2 text-sm text-zinc-200 data-[focus]:bg-zinc-800 data-[selected]:font-semibold data-[selected]:text-indigo-300"
                            >
                              {category.fullPath}
                            </ListboxOption>
                          ))}
                        </ListboxOptions>
                      </div>
                    </Listbox>
                    {categoryError ? (
                      <p role="alert" className="text-xs text-red-300">
                        Select a category before creating the product.
                      </p>
                    ) : null}
                  </Field>

                  <Field className="space-y-1.5">
                    <Label className="block text-sm font-medium text-zinc-200">Status</Label>
                    <Description className="text-xs text-zinc-500">
                      Active products validate required attributes.
                    </Description>
                    <Select
                      value={status}
                      onChange={(event) => onStatusChange(event.target.value)}
                      className={controlClassName}
                    >
                      <option value="DRAFT">Draft</option>
                      <option value="ACTIVE">Active</option>
                    </Select>
                  </Field>
                </div>

                <CreateProductAttributes
                  attributes={effectiveAttrs}
                  dictionaryOptions={dictOptions}
                  attributeInputs={attrInputs}
                  onValueChange={onAttrValueChange}
                  onAddValue={onAddAttrValue}
                  onRemoveValue={onRemoveAttrValue}
                />

                <div className="border-t border-zinc-800 pt-5">
                  <Button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-lg border border-indigo-400/40 bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition data-[hover]:bg-indigo-400 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60"
                  >
                    {isSubmitting ? 'Creating…' : 'Create Product'}
                  </Button>
                </div>
              </Fieldset>
            </form>
          </DisclosurePanel>
        </section>
      )}
    </Disclosure>
  );
}
