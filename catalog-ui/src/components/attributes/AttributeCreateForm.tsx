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

const controlClassName =
  'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 shadow-sm transition data-[focus]:border-indigo-400 data-[focus]:outline-2 data-[focus]:outline-indigo-400/30';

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
              <p className="mt-1 text-sm text-zinc-400">
                Define reusable data fields for your product categories.
              </p>
            </div>
            <DisclosureButton className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-indigo-400/40 bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition data-[hover]:bg-indigo-400 data-[focus]:outline-2 data-[focus]:outline-offset-2 data-[focus]:outline-indigo-300">
              {open ? 'Hide form' : 'Add attribute'}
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
            <form onSubmit={createAttribute}>
              <Fieldset disabled={isSubmitting} className="space-y-5 disabled:opacity-60">
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  <Field className="space-y-1.5">
                    <Label className="block text-sm font-medium text-zinc-200">Code</Label>
                    <Description className="text-xs text-zinc-500">
                      A unique identifier, such as color.
                    </Description>
                    <Input
                      value={code}
                      onChange={(event) => setCode(event.target.value)}
                      placeholder="e.g. color"
                      required
                      className={controlClassName}
                    />
                  </Field>

                  <Field className="space-y-1.5">
                    <Label className="block text-sm font-medium text-zinc-200">Name</Label>
                    <Description className="text-xs text-zinc-500">
                      The label shown to users.
                    </Description>
                    <Input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="e.g. Color"
                      required
                      className={controlClassName}
                    />
                  </Field>

                  <Field className="space-y-1.5">
                    <Label className="block text-sm font-medium text-zinc-200">Data type</Label>
                    <Description className="text-xs text-zinc-500">
                      Choose the kind of value this field stores.
                    </Description>
                    <Select
                      value={dataType}
                      onChange={(event) =>
                        setDataType(event.target.value as Attribute['dataType'])
                      }
                      className={controlClassName}
                    >
                      <option value="TEXT">Text</option>
                      <option value="NUMBER">Number</option>
                      <option value="BOOLEAN">Boolean</option>
                      <option value="DICTIONARY">Dictionary</option>
                    </Select>
                  </Field>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-3 border-t border-zinc-800 pt-4">
                  <Field className="inline-flex items-center gap-2">
                    <Input
                      type="checkbox"
                      checked={required}
                      onChange={(event) => setRequired(event.target.checked)}
                      className="size-4 rounded border-zinc-600 bg-zinc-950 accent-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                    />
                    <Label className="text-sm text-zinc-200">Required</Label>
                  </Field>
                  <Field className="inline-flex items-center gap-2">
                    <Input
                      type="checkbox"
                      checked={multiValued}
                      onChange={(event) => setMultiValued(event.target.checked)}
                      className="size-4 rounded border-zinc-600 bg-zinc-950 accent-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                    />
                    <Label className="text-sm text-zinc-200">Multi-valued</Label>
                  </Field>
                </div>

                <div className="border-t border-zinc-800 pt-5">
                  <Button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-lg border border-indigo-400/40 bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition data-[hover]:bg-indigo-400 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60"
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
