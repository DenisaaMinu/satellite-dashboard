// Small helpers that turn data into the texts the dashboard shows.
// All times are UTC, because operators work in UTC.

import type {
    ChargeState,
    ContactState,
    IsoTime,
    OnOff,
    OscsState,
    PassResult,
    RadioState,
    SailState,
    SatelliteMode,
    Status,
    SunlightState,
    TelemetryValue,
} from "../types/telemetry";
import type { MinMax } from "../types/tabs";
import type { SummaryValue } from "./status";

const MS_PER_MINUTE = 60_000;

/** "2026-11-24T12:04:00Z" -> "12:04" */
export function formatUtcTime(time: IsoTime | Date): string {
    const date = new Date(time);
    const hours = String(date.getUTCHours()).padStart(2, "0");
    const minutes = String(date.getUTCMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
}

/** Whole minutes from `from` to `to` (negative if `to` is earlier) */
function minutesBetween(from: IsoTime | Date, to: IsoTime | Date): number {
    return (new Date(to).getTime() - new Date(from).getTime()) / MS_PER_MINUTE;
}

/** 8 -> "8 min", 98 -> "1 h 38 min", 180 -> "3 h" */
export function formatDuration(minutes: number): string {
    const whole = Math.floor(minutes);
    const hours = Math.floor(whole / 60);
    const rest = whole % 60;
    if (hours === 0) return `${rest} min`;
    if (rest === 0) return `${hours} h`;
    return `${hours} h ${rest} min`;
}

/** How long ago: "8 min", "1 h 38 min". Rounds down, so it never says more time passed than really did. */
export function formatAge(time: IsoTime, now: Date): string {
    const minutes = minutesBetween(time, now);
    // Live data is only seconds old; "0 min" would look like a mistake
    if (minutes < 1) return "< 1 min";
    return formatDuration(minutes);
}

/** Short age for stale values: "8 min" or "3 h" */
export function formatShortAge(time: IsoTime, now: Date): string {
    const minutes = Math.floor(minutesBetween(time, now));
    return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h`;
}

/** How long until: "42 min". Rounds up, so "in 0 min" only happens when it is really now. */
export function formatTimeUntil(time: IsoTime, now: Date): string {
    // Never negative: once the time has passed, show "0 min"
    return formatDuration(Math.max(0, Math.ceil(minutesBetween(now, time))));
}

/** Pass length in minutes, from start to end */
export function passMinutes(start: IsoTime, end: IsoTime): number {
    return Math.round(minutesBetween(start, end));
}

/**
 * A value is stale when it was measured long before the rest of the data arrived.
 * TODO: the rule is not decided yet. For now: older than one orbit (95 min).
 */
export const STALE_AFTER_MINUTES = 95;

/** Footnote under the detail tabs that can show stale values (Figma) */
export const STALE_DATA_NOTE = 'Stale data is shown in grey with its age, never in green: green means "known to be good now".';

export function isStale(measuredAt: IsoTime, receivedAt: IsoTime): boolean {
    return minutesBetween(measuredAt, receivedAt) > STALE_AFTER_MINUTES;
}

/** 6 -> "+6.0", -1.25 -> "-1.3" */
export function formatSigned(value: number, decimals = 1): string {
    const text = value.toFixed(decimals);
    return value > 0 ? `+${text}` : text;
}

/** 51.8 -> "51.8° N", -82.4 -> "82.4° S" */
export function formatLatitude(lat: number): string {
    return `${Math.abs(lat).toFixed(1)}° ${lat >= 0 ? "N" : "S"}`;
}

/** 4.6 -> "4.6° E", -60 -> "60.0° W" */
export function formatLongitude(lon: number): string {
    return `${Math.abs(lon).toFixed(1)}° ${lon >= 0 ? "E" : "W"}`;
}

/** "Charging", or "No data" when nothing was received */
export function labelOrNoData<T extends string>(value: T | null, labels: Record<T, string>): string {
    return value ? labels[value] : "No data";
}

/** "12.3" + "V" -> "12.3 V". Like Figma: no space before °. Used by the helpers below. */
function withUnit(text: string, unit: string | undefined): string {
    if (!unit) return text;
    return unit === "°" ? `${text}°` : `${text} ${unit}`;
}

/** "12.3 V", "64°", or "No data" */
export function formatValue(item: TelemetryValue, decimals: number): string {
    // === null, not !item.value: 0 is a real value (like 0.0 A at night)
    if (item.value === null) return "No data";
    return withUnit(item.value.toFixed(decimals), item.unit);
}

/** "12.3 / 15.9 V" */
export function formatMinMax(minMax: MinMax, unit: string | undefined, decimals: number): string {
    return withUnit(`${minMax.lowest.toFixed(decimals)} / ${minMax.highest.toFixed(decimals)}`, unit);
}

/** "12.0 – 16.0 V", or undefined when the value has no safe range */
export function formatSafeRange(item: TelemetryValue, decimals: number): string | undefined {
    const safe = item.range?.safe;
    if (!safe) return undefined;
    return withUnit(`${safe.min.toFixed(decimals)} – ${safe.max.toFixed(decimals)}`, item.unit);
}

/** Several values as one: "8.0 – 31.5 °C" (from summarizeValues), or "No data" */
export function formatSummary(summary: SummaryValue): string {
    if (summary.value === null) return "No data";
    return withUnit(summary.displayValue, summary.unit);
}

/** Several axes in one line, without the unit: "21.4 / -8.7 / 35.2", or "No data" when one is missing */
export function formatAxes(axes: TelemetryValue[], decimals: number): string {
    if (axes.some((axis) => axis.value === null)) return "No data";
    return axes.map((axis) => axis.value?.toFixed(decimals)).join(" / ");
}

/** "Nominal", or the satellite's own text for a mode we have no label for, or "No data" */
export function formatMode(mode: SatelliteMode | null): string {
    if (!mode) return "No data";
    return modeLabels[mode] ?? mode;
}

// Figma only shows the normal text. The caution and critical texts are our own words.
const cameraToSunWarnings: Partial<Record<Status, string>> = {
    caution: "close to the Sun",
    serious: "close to the Sun",
    critical: "too close to the Sun",
};

/** "64° · not pointing at the Sun", or "No data" */
export function formatCameraToSun(item: TelemetryValue): string {
    if (item.value === null) return "No data";
    return `${formatValue(item, 0)} · ${cameraToSunWarnings[item.status] ?? "not pointing at the Sun"}`;
}

/** "In sunlight · shadow in 23 min", or "No data" */
export function formatSunlight(value: SunlightState | null, nextChange: IsoTime, now: Date): string {
    if (!value) return "No data";
    // What comes next: shadow after sunlight, sunlight after shadow
    const upcoming = value === "sunlight" ? "shadow" : "sunlight";
    return `${sunlightLabels[value]} · ${upcoming} in ${formatTimeUntil(nextChange, now)}`;
}

// ---------- States as words ----------

export const contactLabels: Record<ContactState, string> = {
    contact: "In contact",
    "no-contact": "No contact",
};

export const radioLabels: Record<RadioState, string> = {
    on: "On",
    standby: "Standby",
    off: "Off",
};

export const oscsLabels: Record<OscsState, string> = {
    idle: "Idle",
    sending: "Sending",
    receiving: "Receiving",
};

export const onOffLabels: Record<OnOff, string> = {
    on: "On",
    off: "Off",
};

export const sunlightLabels: Record<SunlightState, string> = {
    sunlight: "In sunlight",
    shadow: "In shadow",
};

export const sailLabels: Record<SailState, string> = {
    stowed: "Stowed",
    deployed: "Deployed",
};

// Labels for the known modes only. Partial = not every mode has a label,
// so TypeScript makes you handle a missing one.
export const modeLabels: Partial<Record<SatelliteMode, string>> = {
    nominal: "Nominal",
    safe: "Safe mode",
    imaging: "Imaging",
};

export const chargeLabels: Record<ChargeState, string> = {
    charging: "Charging",
    draining: "Draining",
};

export const passResultLabels: Record<PassResult, string> = {
    complete: "Complete",
    partial: "Partial",
    missed: "Missed",
};
