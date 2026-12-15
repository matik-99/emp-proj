import { useState, type FormEvent } from 'react';
import {
  Button,
  Field,
  Fieldset,
  Input,
  Label,
} from '@headlessui/react';
import { api } from '../../api';

export function CreateDictionaryValueForm({
  attributeId,
  onRefresh,
  notify,
  onError,
}: {
  attributeId: number;
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [value, setValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addValue = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await api.addDictionaryValue(attributeId, value);
      setValue('');
      notify('Dictionary value added!');
      await onRefresh();
    } catch (error) {
      onError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/85 p-5 shadow-[0_10px_25px_-5px_rgb(0_0_0_/_0.35)]">
      <h3 className="text-base font-semibold text-white">Add a value</h3>
      <form onSubmit={(event) => void addValue(event)}>
        <Fieldset
          disabled={isSubmitting}
          className="flex flex-col items-end gap-3 disabled:opacity-60 sm:flex-row"
        >
          <Field className="w-full space-y-1.5">
            <Label className="text-sm font-medium text-zinc-200">Value</Label>
            <Input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="e.g. Blue"
              required
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 shadow-sm transition data-[focus]:border-indigo-400 data-[focus]:outline-2 data-[focus]:outline-indigo-400/30"
            />
          </Field>
          <Button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-indigo-400/40 bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition data-[hover]:bg-indigo-400 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60"
          >
            {isSubmitting ? 'Adding...' : 'Add value'}
          </Button>
        </Fieldset>
      </form>
    </section>
  );
}
