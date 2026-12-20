// OWASP MASVS-CODE-4: Validate and sanitize untrusted inputs (URL query params, API responses, links).
import type { MapView } from "../features/orbit/ViewSwitch";
import type { Pass, PassResult, Status } from "../types/telemetry";

const VALID_STATUSES = new Set<Status>(["critical", "serious", "caution", "normal", "standby", "off"]);
const VALID_PASS_RESULTS = new Set<PassResult>(["complete", "partial", "missed"]);

/** Restricts outbound links to strict https: origins, blocking javascript:, data:, or http: URLs. */
export function isSafeHttpsUrl(rawUrl: string): boolean {
    try {
        const parsed = new URL(rawUrl);
        return parsed.protocol === "https:";
    } catch {
        return false;
    }
}

/** Validates the ?view= query parameter on the Orbit page against an explicit allowlist. */
export function sanitizeMapView(rawView: string | null | undefined): MapView {
    return rawView === "2d" ? "2d" : "3d";
}

/** Validates an Astro UXDS status level from untrusted backend payloads. */
export function isValidStatus(value: unknown): value is Status {
    return typeof value === "string" && VALID_STATUSES.has(value as Status);
}

/** Validates an ISO-8601 timestamp string. */
export function isValidIsoTime(value: unknown): value is string {
    return typeof value === "string" && value.length >= 10 && !Number.isNaN(Date.parse(value));
}

/** Runtime validator for ground station Pass records received from the backend API. */
export function parsePassRecord(input: unknown): Pass | null {
    if (typeof input !== "object" || input === null) return null;
    const record = input as Record<string, unknown>;

    const id = typeof record.id === "number" && Number.isInteger(record.id) && record.id >= 0 ? record.id : null;
    const start = isValidIsoTime(record.start) ? record.start : null;
    const end = isValidIsoTime(record.end) ? record.end : null;
    const framesReceived =
        typeof record.framesReceived === "number" &&
        Number.isFinite(record.framesReceived) &&
        record.framesReceived >= 0
            ? record.framesReceived
            : null;
    const framesExpected =
        typeof record.framesExpected === "number" &&
        Number.isFinite(record.framesExpected) &&
        record.framesExpected >= 0
            ? record.framesExpected
            : null;
    const signalStrengthDb =
        typeof record.signalStrengthDb === "number" && Number.isFinite(record.signalStrengthDb)
            ? record.signalStrengthDb
            : null;
    const downlinkRateKbps =
        typeof record.downlinkRateKbps === "number" &&
        Number.isFinite(record.downlinkRateKbps) &&
        record.downlinkRateKbps >= 0
            ? record.downlinkRateKbps
            : null;
    const result =
        typeof record.result === "string" && VALID_PASS_RESULTS.has(record.result as PassResult)
            ? (record.result as PassResult)
            : null;

    if (
        id === null ||
        start === null ||
        end === null ||
        framesReceived === null ||
        framesExpected === null ||
        signalStrengthDb === null ||
        downlinkRateKbps === null ||
        result === null
    ) {
        return null;
    }

    return {
        id,
        start,
        end,
        framesReceived,
        framesExpected,
        signalStrengthDb,
        downlinkRateKbps,
        result,
    };
}
