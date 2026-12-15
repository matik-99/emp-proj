import type { Attribute, Category } from '../types';
import { AttributeAssignmentForm } from './attributes/AttributeAssignmentForm';
import { AttributeCreateForm } from './attributes/AttributeCreateForm';
import { AttributesTable } from './attributes/AttributesTable';
import '../styles/attributes-view.css';

export function AttributesView({
  categories,
  attributes,
  onCreated,
  notify,
  onError,
}: {
  categories: Category[];
  attributes: Attribute[];
  onCreated: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  return (
    <div className="attributes-page">
      <AttributeCreateForm onCreated={onCreated} notify={notify} onError={onError} />
      <AttributeAssignmentForm
        categories={categories}
        attributes={attributes}
        notify={notify}
        onError={onError}
      />
      <AttributesTable
        attributes={attributes}
        onRefresh={onCreated}
        notify={notify}
        onError={onError}
      />
    </div>
  );
}
