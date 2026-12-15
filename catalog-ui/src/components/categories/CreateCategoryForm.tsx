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
import { sortCategories } from './categoryHelpers';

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
  const sortedCategories = sortCategories(categories);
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
        <section className="categories-section">
          <div className="categories-header">
            <div>
              <h2 className="categories-title">Create Category</h2>
              <p className="categories-description">
                Add a category and optionally place it under a parent.
              </p>
            </div>
            <DisclosureButton className="categories-disclosure-button">
              {open ? 'Hide form' : 'Add category'}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={`categories-disclosure-icon${open ? ' is-open' : ''}`}
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </DisclosureButton>
          </div>

          <DisclosurePanel className="categories-form-panel">
            <form onSubmit={submit}>
              <Fieldset disabled={isSubmitting} className="categories-fieldset">
                <div className="categories-fields-grid">
                  <Field className="categories-field">
                    <Label className="categories-label">Category name</Label>
                    <Description className="categories-field-description">
                      Use a clear name, such as Books.
                    </Description>
                    <Input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="e.g. Books"
                      required
                      className="categories-form-control"
                    />
                  </Field>

                  <Field className="categories-field">
                    <Label className="categories-label">Parent category</Label>
                    <Description className="categories-field-description">
                      Leave this as a root category or choose a parent.
                    </Description>
                    <Listbox value={parentId} onChange={setParentId} name="parentId">
                      <div className="categories-parent-picker">
                        <ListboxButton className="categories-form-control categories-parent-button">
                          <span
                            className={
                              selectedParent
                                ? 'categories-selected-parent'
                                : 'categories-parent-placeholder'
                            }
                          >
                            {selectedParent?.fullPath ?? 'Root category'}
                          </span>
                          <span aria-hidden="true" className="categories-parent-caret" />
                        </ListboxButton>
                        <ListboxOptions anchor="bottom start" className="categories-parent-options">
                          <ListboxOption
                            value=""
                            className="categories-parent-option categories-parent-option-root"
                          >
                            Root category
                          </ListboxOption>
                          {sortedCategories.map((category) => (
                            <ListboxOption
                              key={category.id}
                              value={String(category.id)}
                              className="categories-parent-option"
                            >
                              {category.fullPath}
                            </ListboxOption>
                          ))}
                        </ListboxOptions>
                      </div>
                    </Listbox>
                  </Field>
                </div>

                <div className="categories-submit-row">
                  <Button type="submit" className="categories-submit-button">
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
