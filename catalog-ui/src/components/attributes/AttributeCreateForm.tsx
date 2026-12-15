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
  Select,
} from '@headlessui/react';
import { api } from '../../api';
import type { Attribute } from '../../types';

export function AttributeCreateForm({
  onCreated,
  notify,
  onError,
}: {
  onCreated: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [dataType, setDataType] = useState<Attribute['dataType']>('TEXT');
  const [required, setRequired] = useState(false);
  const [multiValued, setMultiValued] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createAttribute = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await api.createAttribute({ code, name, dataType, required, multiValued });
      setCode('');
      setName('');
      notify('Attribute created!');
      await onCreated();
    } catch (error) {
      onError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Disclosure>
      {({ open }) => (
        <section className="attributes-section">
          <div className="attributes-header">
            <div>
              <h2 className="attributes-title">Create Attribute</h2>
              <p className="attributes-section-description">
                Define reusable data fields for your product categories.
              </p>
            </div>
            <DisclosureButton className="attributes-disclosure-button">
              {open ? 'Hide form' : 'Add attribute'}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={`attributes-disclosure-icon${open ? ' attributes-disclosure-icon-open' : ''}`}
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </DisclosureButton>
          </div>

          <DisclosurePanel className="attributes-panel">
            <form onSubmit={createAttribute}>
              <Fieldset disabled={isSubmitting} className="attributes-create-fieldset">
                <div className="attributes-create-grid">
                  <Field className="attributes-field">
                    <Label className="attributes-label">Code</Label>
                    <Description className="attributes-description">
                      A unique identifier, such as color.
                    </Description>
                    <Input
                      value={code}
                      onChange={(event) => setCode(event.target.value)}
                      placeholder="e.g. color"
                      required
                      className="attributes-control"
                    />
                  </Field>

                  <Field className="attributes-field">
                    <Label className="attributes-label">Name</Label>
                    <Description className="attributes-description">
                      The label shown to users.
                    </Description>
                    <Input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="e.g. Color"
                      required
                      className="attributes-control"
                    />
                  </Field>

                  <Field className="attributes-field">
                    <Label className="attributes-label">Data type</Label>
                    <Description className="attributes-description">
                      Choose the kind of value this field stores.
                    </Description>
                    <Select
                      value={dataType}
                      onChange={(event) =>
                        setDataType(event.target.value as Attribute['dataType'])
                      }
                      className="attributes-control"
                    >
                      <option value="TEXT">Text</option>
                      <option value="NUMBER">Number</option>
                      <option value="BOOLEAN">Boolean</option>
                      <option value="DICTIONARY">Dictionary</option>
                    </Select>
                  </Field>
                </div>

                <div className="attributes-checkbox-group">
                  <Field className="attributes-checkbox-field">
                    <Input
                      type="checkbox"
                      checked={required}
                      onChange={(event) => setRequired(event.target.checked)}
                      className="attributes-checkbox"
                    />
                    <Label className="attributes-checkbox-label">Required</Label>
                  </Field>
                  <Field className="attributes-checkbox-field">
                    <Input
                      type="checkbox"
                      checked={multiValued}
                      onChange={(event) => setMultiValued(event.target.checked)}
                      className="attributes-checkbox"
                    />
                    <Label className="attributes-checkbox-label">Multi-valued</Label>
                  </Field>
                </div>

                <div className="attributes-form-submit">
                  <Button
                    type="submit"
                    className="attributes-submit-button"
                  >
                    {isSubmitting ? 'Creating...' : 'Create Attribute'}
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
