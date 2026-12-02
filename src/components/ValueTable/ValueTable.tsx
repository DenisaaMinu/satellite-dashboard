import type { ReactNode } from "react";
import type { Status } from "../../types/telemetry";
import { toProblemStatus } from "../../utils/status";
import { DataTable, type Column } from "../DataTable/DataTable";

import styles from "./ValueTable.module.css";

export interface ValueTableRow {
    label: string;
    now: ReactNode;
    /** Colours the "Now" value, like on the cards. Only problems get a colour. */
    nowStatus?: Status;
    safeRange?: ReactNode;
    lowestHighest?: ReactNode;
    /** Usually a <StatusBadge />. Leave out for values without a safe range. */
    status?: ReactNode;
}

interface ValueTableProps {
    rows: ValueTableRow[];
    /** e.g. "Lowest / highest last 8 passes" */
    lowestHighestHeader: string;
    caption: string;
}

/** The "Now" value, in the status colour when it is a problem (caution, serious, critical) */
function NowCell({ row }: { row: ValueTableRow }) {
    const problem = row.nowStatus ? toProblemStatus(row.nowStatus) : undefined;
    return problem ? <span className={styles[problem]}>{row.now}</span> : row.now;
}

// The value table under the chart on the detail tabs.
export function ValueTable({ rows, lowestHighestHeader, caption }: ValueTableProps) {
    const columns: Column<ValueTableRow>[] = [
        { header: "Value", cell: (row) => row.label },
        { header: "Now", cell: (row) => <NowCell row={row} />, strong: true },
        { header: "Safe range", cell: (row) => row.safeRange },
        { header: lowestHighestHeader, cell: (row) => row.lowestHighest },
        { header: "Status", cell: (row) => row.status },
    ];

    return <DataTable columns={columns} rows={rows} rowKey={(row) => row.label} caption={caption} />;
}
