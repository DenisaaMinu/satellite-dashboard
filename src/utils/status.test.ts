import { describe, expect, it } from "vitest";
import type { SafeRange } from "../types/telemetry";
import { rangeReason, statusFromRange } from "./status";

const BATTERY_VOLTAGE_RANGE: SafeRange = {
    min: 10,
    max: 17,
    safe: { min: 12, max: 16 },
    caution: { min: 12.8, max: 15.5 },
};

describe("status utilities", () => {
    it("classifies values into normal, caution, and critical bands", () => {
        expect(statusFromRange(14.2, BATTERY_VOLTAGE_RANGE)).toBe("normal");
        expect(statusFromRange(12.4, BATTERY_VOLTAGE_RANGE)).toBe("caution");
        expect(statusFromRange(15.7, BATTERY_VOLTAGE_RANGE)).toBe("caution");
        expect(statusFromRange(11.5, BATTERY_VOLTAGE_RANGE)).toBe("critical");
        expect(statusFromRange(16.5, BATTERY_VOLTAGE_RANGE)).toBe("critical");
    });

    it("produces clear human-readable reasons for out-of-range and near-limit values", () => {
        expect(rangeReason(11.5, BATTERY_VOLTAGE_RANGE, "V")).toBe("below the safe minimum of 12 V");
        expect(rangeReason(16.5, BATTERY_VOLTAGE_RANGE, "V")).toBe("above the safe maximum of 16 V");
        expect(rangeReason(12.4, BATTERY_VOLTAGE_RANGE, "V")).toBe("close to the safe minimum of 12 V");
        expect(rangeReason(15.7, BATTERY_VOLTAGE_RANGE, "V")).toBe("close to the safe maximum of 16 V");
    });
});
