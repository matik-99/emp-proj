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
    <section className="dictionary-panel">
      <h3 className="dictionary-panel-title">Add a value</h3>
      <form onSubmit={(event) => void addValue(event)}>
        <Fieldset
          disabled={isSubmitting}
          className="dictionary-create-fields"
        >
          <Field className="dictionary-value-field">
            <Label className="dictionary-field-label">Value</Label>
            <Input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="e.g. Blue"
              required
              className="dictionary-control"
            />
          </Field>
          <Button
            type="submit"
            className="dictionary-submit-button"
          >
            {isSubmitting ? 'Adding...' : 'Add value'}
          </Button>
        </Fieldset>
      </form>
    </section>
  );
}
