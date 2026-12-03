// Turns a value + its safe range into a status, and explains why.
import type { ProblemStatus, SafeRange, Status, TelemetryValue } from "../types/telemetry";

/** Outside the safe band = critical, inside safe but outside caution = caution (close to the limit) */
export function statusFromRange(value: number, range: SafeRange): Extract<Status, "normal" | "caution" | "critical"> {
    if (value < range.safe.min || value > range.safe.max) return "critical";
    if (value < range.caution.min || value > range.caution.max) return "caution";
    return "normal";
}

/** "above the safe maximum of 70 °C", "close to the safe minimum of 12 V" */
export function rangeReason(value: number, range: SafeRange, unit: string): string {
    const { safe } = range;
    if (value < safe.min) return `below the safe minimum of ${safe.min} ${unit}`;
    if (value > safe.max) return `above the safe maximum of ${safe.max} ${unit}`;
    const closerToMin = value - safe.min < safe.max - value;
    return closerToMin
        ? `close to the safe minimum of ${safe.min} ${unit}`
        : `close to the safe maximum of ${safe.max} ${unit}`;
}

/** Turns a Status into a ProblemStatus, or undefined if it's not a problem status. (narrowing the type of a string to a ProblemStatus) */
export function toProblemStatus(status: Status): ProblemStatus | undefined {
    if (status === "caution" || status === "serious" || status === "critical") {
        return status;
    }
    return undefined;
}

/** Get the worst status for a value card */
export function worstStatus(values: TelemetryValue<number | string>[]): ProblemStatus | undefined {
    if (values.some((item) => item.status === "critical")) return "critical";
    if (values.some((item) => item.status === "serious")) return "serious";
    if (values.some((item) => item.status === "caution")) return "caution";
    return undefined;
}

/** A telemetry value plus the text to show instead of the number */
export type SummaryValue = TelemetryValue & { displayValue: string };

/**
 * Turns several values (like the 6 solar panels) into one row:
 * the text shows lowest – highest, the marker shows the highest.
 */
export function summarizeValues(label: string, values: TelemetryValue[], decimals: number): SummaryValue {
    // 1. Only the numbers, without the missing ones: [31.5, 8.0, 22.4, ...]
    const numbers = values
        .map((item) => item.value)
        .filter((number) => number !== null);

    // 2. Lowest and highest
    const lowest = Math.min(...numbers);
    const highest = Math.max(...numbers);

    // 3. The value that has the highest number
    const highestValue = values.find((item) => item.value === highest) ?? values[0];

    return {
        ...highestValue, // copies unit, range, measuredAt, receivedAt, value
        label,
        displayValue: numbers.length === 0
            ? "No data"
            : `${lowest.toFixed(decimals)} – ${highest.toFixed(decimals)}`,
        status: worstStatus(values) ?? "normal",
    };
}
