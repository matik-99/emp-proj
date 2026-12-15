import { useState, type FormEvent } from 'react';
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
} from '@headlessui/react';
import { api } from '../../api';
import type { Category } from '../../types';

const controlClassName =
  'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 shadow-sm transition data-[focus]:border-indigo-400 data-[focus]:outline-2 data-[focus]:outline-indigo-400/30';

export function CreateCategoryForm({
  categories,
  onCreated,
  notify,
  onError,
}: {
  categories: Category[];
  onCreated: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const selectedParent = categories.find((category) => String(category.id) === parentId);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await api.createCategory({
        name,
        parentId: parentId ? Number(parentId) : null,
      });
      setName('');
      setParentId('');
      notify('Category created!');
      await onCreated();
    } catch (err) {
      onError(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Disclosure>
      {({ open }) => (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-white">Create Category</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Add a category and optionally place it under a parent.
              </p>
            </div>
            <DisclosureButton className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-indigo-400/40 bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition data-[hover]:bg-indigo-400 data-[focus]:outline-2 data-[focus]:outline-offset-2 data-[focus]:outline-indigo-300">
              {open ? 'Hide form' : 'Add category'}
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
            <form onSubmit={submit}>
              <Fieldset disabled={isSubmitting} className="space-y-5 disabled:opacity-60">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field className="space-y-1.5">
                    <Label className="block text-sm font-medium text-zinc-200">Category name</Label>
                    <Description className="text-xs text-zinc-500">
                      Use a clear name, such as Books.
                    </Description>
                    <Input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="e.g. Books"
                      required
                      className={controlClassName}
                    />
                  </Field>

                  <Field className="space-y-1.5">
                    <Label className="block text-sm font-medium text-zinc-200">Parent category</Label>
                    <Description className="text-xs text-zinc-500">
                      Leave this as a root category or choose a parent.
                    </Description>
                    <Listbox value={parentId} onChange={setParentId} name="parentId">
                      <div className="relative">
                        <ListboxButton className={`${controlClassName} cursor-pointer text-left`}>
                          <span className={selectedParent ? 'text-zinc-100' : 'text-zinc-500'}>
                            {selectedParent?.fullPath ?? 'Root category'}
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
                            Root category
                          </ListboxOption>
                          {categories.map((category) => (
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
                  </Field>
                </div>

                <div className="border-t border-zinc-800 pt-5">
                  <Button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-lg border border-indigo-400/40 bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition data-[hover]:bg-indigo-400 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60"
                  >
                    {isSubmitting ? 'Creating...' : 'Create Category'}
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
