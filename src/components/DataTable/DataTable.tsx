import type { ReactNode } from "react";

import styles from "./DataTable.module.css";

export interface Column<Row> {
    header: string;
    /** What to show in this column for one row */
    cell: (row: Row) => ReactNode;
    /** Bold text, for the "Now" and "Time" columns */
    strong?: boolean;
}

interface DataTableProps<Row> {
    columns: Column<Row>[];
    rows: Row[];
    /** A unique key per row, for React */
    rowKey: (row: Row) => string | number;
    /** Hidden title for screen readers, e.g. "Communications values" */
    caption: string;
    /** Optional: makes the rows clickable, e.g. to show that value in a chart */
    onRowClick?: (row: Row) => void;
    /** Optional: which rows are highlighted, e.g. the value shown in the chart */
    isRowSelected?: (row: Row) => boolean;
}

// A plain table. <Row> is a generic: the table works with any kind of row,
// and TypeScript checks that every column's cell() gets the right row type.
export function DataTable<Row>({ columns, rows, rowKey, caption, onRowClick, isRowSelected }: DataTableProps<Row>) {
    return (
        <table className={styles.table}>
            <caption className={styles.caption}>{caption}</caption>
            <thead>
                <tr>
                    {columns.map((column) => (
                        <th key={column.header} scope="col" className={styles.th}>
                            {column.header}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {rows.map((row) => {
                    const key = rowKey(row);
                    const selected = isRowSelected?.(row) ?? false;
                    const rowClassNames = [onRowClick && styles.clickable, selected && styles.selected]
                        .filter(Boolean)
                        .join(" ");

                    return (
                        // Mouse: the whole row is clickable.
                        // Keyboard: the button in the first cell (Tab to it, Enter or Space). Its click bubbles up to the row.
                        <tr key={key} className={rowClassNames || undefined} onClick={onRowClick && (() => onRowClick(row))}>
                            {columns.map((column, index) => (
                                <td
                                    key={column.header}
                                    className={column.strong ? `${styles.td} ${styles.strong}` : styles.td}
                                >
                                    {onRowClick && index === 0 ? (
                                        <button type="button" className={styles.rowButton} aria-pressed={selected}>
                                            {column.cell(row)}
                                        </button>
                                    ) : (
                                        column.cell(row)
                                    )}
                                </td>
                            ))}
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}
