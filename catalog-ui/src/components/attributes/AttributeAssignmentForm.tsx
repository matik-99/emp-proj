import { useState, type FormEvent } from 'react';
import { Button, Description, Field, Fieldset, Label, Select } from '@headlessui/react';
import { api } from '../../api';
import type { Attribute, Category } from '../../types';
import { sortCategories } from '../categories/categoryHelpers';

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
  const sortedCategories = sortCategories(categories);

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
        <p className="attributes-section-description">
          Make an attribute available to products in a category.
        </p>
      </div>

      <form onSubmit={assignAttribute} className="attributes-assignment-form">
        <Fieldset disabled={isSubmitting} className="attributes-assignment-fieldset">
          <Field className="attributes-field">
            <Label className="attributes-label">Category</Label>
            <Description className="attributes-description">
              Select where this attribute should be available.
            </Description>
            <Select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              required
              className="attributes-control"
            >
              <option value="">Select a category</option>
              {sortedCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.fullPath}
                </option>
              ))}
            </Select>
          </Field>

          <Field className="attributes-field">
            <Label className="attributes-label">Attribute</Label>
            <Description className="attributes-description">
              Choose the attribute to assign.
            </Description>
            <Select
              value={attributeId}
              onChange={(event) => setAttributeId(event.target.value)}
              required
              className="attributes-control"
            >
              <option value="">Select an attribute</option>
              {attributes.map((attribute) => (
                <option key={attribute.id} value={attribute.id}>
                  {attribute.name} ({attribute.code})
                </option>
              ))}
            </Select>
          </Field>

          <Button type="submit" className="attributes-submit-button">
            {isSubmitting ? 'Assigning...' : 'Assign Attribute'}
          </Button>
        </Fieldset>
      </form>
    </section>
  );
}
