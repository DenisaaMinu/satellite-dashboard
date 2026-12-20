import { describe, expect, it } from "vitest";
import { isSafeHttpsUrl, isValidIsoTime, isValidStatus, parsePassRecord, sanitizeMapView } from "./telemetryValidation";

describe("telemetryValidation (OWASP MASVS-CODE-4)", () => {
    it("restricts outbound URLs to https only", () => {
        expect(isSafeHttpsUrl("https://www.inholland.nl")).toBe(true);
        expect(isSafeHttpsUrl("http://example.com")).toBe(false);
        expect(isSafeHttpsUrl("javascript:alert(1)")).toBe(false);
        expect(isSafeHttpsUrl("not-a-url")).toBe(false);
    });

    it("sanitizes Orbit map view query params strictly", () => {
        expect(sanitizeMapView("2d")).toBe("2d");
        expect(sanitizeMapView("3d")).toBe("3d");
        expect(sanitizeMapView("<script>alert(1)</script>")).toBe("3d");
        expect(sanitizeMapView(null)).toBe("3d");
    });

    it("validates status levels and ISO timestamps", () => {
        expect(isValidStatus("critical")).toBe(true);
        expect(isValidStatus("unknown")).toBe(false);
        expect(isValidIsoTime("2026-11-24T12:04:00Z")).toBe(true);
        expect(isValidIsoTime("invalid-date")).toBe(false);
    });

    it("validates Pass payloads and rejects malformed records", () => {
        const valid = parsePassRecord({
            id: 42,
            start: "2026-11-24T11:56:00Z",
            end: "2026-11-24T12:04:00Z",
            framesReceived: 412,
            framesExpected: 412,
            signalStrengthDb: 6.0,
            downlinkRateKbps: 9.6,
            result: "complete",
        });
        expect(valid).not.toBeNull();
        expect(valid?.id).toBe(42);

        expect(parsePassRecord({ id: -1, result: "complete" })).toBeNull();
        expect(parsePassRecord(null)).toBeNull();
    });
});
