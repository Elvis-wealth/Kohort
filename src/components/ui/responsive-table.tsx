import type { ReactNode } from "react";

export interface ResponsiveTableColumn<T> {
  header: ReactNode;
  cell: (item: T) => ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

interface ResponsiveTableProps<T> {
  items: readonly T[];
  columns: readonly ResponsiveTableColumn<T>[];
  renderCard: (item: T) => ReactNode;
  getKey: (item: T) => string;
  emptyState?: ReactNode;
  minWidth?: string;
}

const DEFAULT_HEADER_CLASS = "px-3 py-3.5 font-medium";
const DEFAULT_CELL_CLASS = "px-3 py-4";

/**
 * A table that renders as full columns on desktop (`xl`, 1280px and up) and as
 * a stacked card list below that (phones and tablets), so it never scrolls
 * horizontally on phones or tablets.
 */
export function ResponsiveTable<T>({
  items,
  columns,
  renderCard,
  getKey,
  emptyState,
  minWidth = "900px",
}: ResponsiveTableProps<T>) {
  const showEmpty = items.length === 0 && emptyState != null;

  return (
    <section className="w-full min-w-0 overflow-hidden rounded-[16px] border border-line-subtle bg-surface">
      <div className="xl:hidden">
        {showEmpty ? (
          <div className="px-5 py-16 text-center">{emptyState}</div>
        ) : (
          <ul className="flex flex-col divide-y divide-divider">
            {items.map((item) => (
              <li key={getKey(item)}>{renderCard(item)}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="hidden w-full overflow-x-auto xl:block">
        <table
          className="w-full border-collapse text-body-sm"
          style={{ minWidth }}
        >
          <thead>
            <tr className="bg-surface-alt text-left text-muted">
              {columns.map((column, index) => (
                <th
                  key={index}
                  className={column.headerClassName ?? DEFAULT_HEADER_CLASS}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {showEmpty ? (
              <tr className="border-t border-divider">
                <td colSpan={columns.length} className="px-5 py-16 text-center">
                  {emptyState}
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={getKey(item)} className="border-t border-divider">
                  {columns.map((column, index) => (
                    <td
                      key={index}
                      className={column.cellClassName ?? DEFAULT_CELL_CLASS}
                    >
                      {column.cell(item)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
