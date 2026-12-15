import type { Attribute } from '../../types';
import { AttributeTableRow } from './AttributeTableRow';

export function AttributesTable({
  attributes,
  onRefresh,
  notify,
  onError,
}: {
  attributes: Attribute[];
  onRefresh: () => Promise<void>;
  notify: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  return (
    <section className="attributes-section">
      <div className="attributes-header">
        <h2 className="attributes-title">All Attributes ({attributes.length})</h2>
      </div>

      <div className="attributes-table-scroll">
        <table className="attributes-table">
          <thead className="attributes-table-head">
            <tr>
              <th scope="col" className="attributes-table-heading">
                ID
              </th>
              <th scope="col" className="attributes-table-heading">
                Code
              </th>
              <th scope="col" className="attributes-table-heading">
                Name
              </th>
              <th scope="col" className="attributes-table-heading">
                Type
              </th>
              <th scope="col" className="attributes-table-heading">
                Required
              </th>
              <th scope="col" className="attributes-table-heading">
                Multi-valued
              </th>
              <th scope="col" className="attributes-table-heading">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="attributes-table-body">
            {attributes.length === 0 ? (
              <tr>
                <td colSpan={7} className="attributes-empty-cell">
                  No attributes found.
                </td>
              </tr>
            ) : (
              attributes.map((attribute) => (
                <AttributeTableRow
                  key={attribute.id}
                  attribute={attribute}
                  onRefresh={onRefresh}
                  notify={notify}
                  onError={onError}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
