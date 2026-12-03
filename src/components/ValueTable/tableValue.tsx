import type { ReactNode } from "react";
import type { MinMax } from "../../types/tabs";
import type { TelemetryValue } from "../../types/telemetry";
import { formatMinMax, formatValue } from "../../utils/format";
import { StatusBadge } from "../StatusBadge/StatusBadge";
import type { ValueTableRow } from "./ValueTable";

/**
 * One value for a ValueTable: only what is different per row.
 * toValueTableRow() does what is the same for every row.
 */
export interface TableValue {
    item: TelemetryValue;
    lastOrbit: MinMax;
    decimals: number;
    safeRange?: string;
    /** Text instead of the single value, e.g. "3.62 – 3.68 V" for several cells */
    now?: string;
    /** Instead of the normal status badge, e.g. a "Stale · 3 h old" badge */
    status?: ReactNode;
}

/** Turns one TableValue into a row: value + unit, lowest / highest, status badge */
export function toValueTableRow(value: TableValue): ValueTableRow {
    return {
        label: value.item.label,
        now: value.now ?? formatValue(value.item, value.decimals),
        nowStatus: value.item.status,
        safeRange: value.safeRange,
        lowestHighest: formatMinMax(value.lastOrbit, value.item.unit, value.decimals),
        status: value.status ?? <StatusBadge status={value.item.status} variant="quiet" />,
    };
}
