type Props = {
  columns: string[];
  rows: any[];
  loading?: boolean;
  onEdit?: (row: any) => void;
  onDelete?: (row: any) => void;
  idKey?: string;
};

function renderCell(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "yes" : "no";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export function DataTable({ columns, rows, loading, onEdit, onDelete, idKey = "id" }: Props) {
  if (loading) return <div className="empty">Loading…</div>;
  if (!rows.length) return <div className="empty">No records yet.</div>;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
            {(onEdit || onDelete) && <th className="actions-col">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={String(row?.[idKey] ?? index)}>
              {columns.map((column) => (
                <td key={column}>{renderCell(row?.[column])}</td>
              ))}
              {(onEdit || onDelete) && (
                <td className="actions-col">
                  {onEdit && (
                    <button className="btn tiny" onClick={() => onEdit(row)}>
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button className="btn tiny danger" onClick={() => onDelete(row)}>
                      Delete
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
