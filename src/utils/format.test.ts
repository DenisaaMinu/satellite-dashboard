import { describe, expect, it } from "vitest";
import {
    formatAge,
    formatDuration,
    formatLatitude,
    formatLongitude,
    formatShortAge,
    formatSigned,
    formatTimeUntil,
    formatUtcTime,
    isStale,
    passMinutes,
} from "./format";

describe("format utilities", () => {
    it("formats UTC time as HH:MM", () => {
        expect(formatUtcTime("2026-11-24T12:04:00Z")).toBe("12:04");
        expect(formatUtcTime("2026-11-24T00:05:59Z")).toBe("00:05");
    });

    it("formats durations cleanly across minutes and hours", () => {
        expect(formatDuration(8)).toBe("8 min");
        expect(formatDuration(98)).toBe("1 h 38 min");
        expect(formatDuration(180)).toBe("3 h");
    });

    it("formats relative ages and countdowns safely", () => {
        const now = new Date("2026-11-24T12:12:00Z");
        expect(formatAge("2026-11-24T12:11:30Z", now)).toBe("< 1 min");
        expect(formatAge("2026-11-24T12:04:00Z", now)).toBe("8 min");
        expect(formatShortAge("2026-11-24T09:00:00Z", now)).toBe("3 h");
        expect(formatTimeUntil("2026-11-24T12:54:00Z", now)).toBe("42 min");
        expect(formatTimeUntil("2026-11-24T11:00:00Z", now)).toBe("0 min");
    });

    it("computes pass duration and stale status accurately", () => {
        expect(passMinutes("2026-11-24T11:56:00Z", "2026-11-24T12:04:00Z")).toBe(8);
        expect(isStale("2026-11-24T10:00:00Z", "2026-11-24T12:00:00Z")).toBe(true);
        expect(isStale("2026-11-24T11:30:00Z", "2026-11-24T12:00:00Z")).toBe(false);
    });

    it("formats signed numbers and geographic coordinates", () => {
        expect(formatSigned(6)).toBe("+6.0");
        expect(formatSigned(-1.25)).toBe("-1.3");
        expect(formatSigned(0)).toBe("0.0");
        expect(formatLatitude(51.8)).toBe("51.8° N");
        expect(formatLatitude(-82.4)).toBe("82.4° S");
        expect(formatLongitude(4.6)).toBe("4.6° E");
        expect(formatLongitude(-60)).toBe("60.0° W");
    });
});
