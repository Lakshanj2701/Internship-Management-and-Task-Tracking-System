export default function DataTable({ columns, data, keyField = 'id', onRowClick, rowClassName }) {
  return (
    <div className="scrollbar-thin overflow-x-auto rounded-2xl border border-ink-100 bg-white shadow-soft">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-ink-100 bg-ink-50/60">
            {columns.map((col) => (
              <th
                key={col.key}
                className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={row[keyField]}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`border-b border-ink-50 last:border-0 ${onRowClick ? 'cursor-pointer transition hover:bg-brand-50/40' : ''} ${
                rowClassName ? rowClassName(row) : ''
              }`}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3.5 text-ink-700 ${col.wrap ? '' : 'whitespace-nowrap'}`}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
