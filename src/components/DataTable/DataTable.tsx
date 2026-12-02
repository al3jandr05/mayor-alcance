import clsx from "clsx";
import { Fragment, type ReactNode } from "react";
import styles from "./DataTable.module.css";

export interface Column<T> {
  key: string;
  header: ReactNode;
  /** Ancho CSS de la columna, ej. "160px" o "18%". */
  width?: string;
  align?: "left" | "right" | "center";
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  emptyMessage?: string;
  minWidth?: number;
  renderRowFooter?: (row: T) => ReactNode;
  rowFooterColSpan?: number;
}

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  emptyMessage = "No hay registros para los filtros seleccionados.",
  minWidth,
  renderRowFooter,
  rowFooterColSpan,
}: DataTableProps<T>) {
  const footerColSpan = Math.min(Math.max(1, rowFooterColSpan ?? columns.length), columns.length);

  return (
    <table className={styles.table} style={minWidth ? { minWidth } : undefined}>
      <colgroup>
        {columns.map((col) => (
          <col key={col.key} style={col.width ? { width: col.width } : undefined} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key} scope="col" className={clsx(styles.th, col.align && styles[col.align])}>
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td colSpan={columns.length} className={styles.empty}>
              {emptyMessage}
            </td>
          </tr>
        ) : (
          rows.map((row) => {
            const footer = renderRowFooter?.(row);
            const hasFooter = footer !== null && footer !== undefined && footer !== false;
            return (
              <Fragment key={getRowKey(row)}>
                <tr className={clsx(styles.row, hasFooter && styles.rowWithFooter)}>
                  {columns.map((col) => (
                    <td key={col.key} className={clsx(styles.td, col.align && styles[col.align])}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
                {hasFooter && (
                  <tr className={styles.summaryRow}>
                    <td colSpan={footerColSpan} className={styles.summaryCell}>
                      {footer}
                    </td>
                    {footerColSpan < columns.length && (
                      <td colSpan={columns.length - footerColSpan} className={styles.footerRemainder} />
                    )}
                  </tr>
                )}
              </Fragment>
            );
          })
        )}
      </tbody>
    </table>
  );
}
