import { describe, expect, it } from "vitest";
import type { Alert } from "../../types/alerts";
import { groupAlerts } from "./alertGroups";

const NOW = new Date("2026-11-24T12:00:00Z");

const SAMPLE_ALERTS: Alert[] = [
    {
        id: "caution-1",
        label: "Storage used",
        value: 82,
        unit: "%",
        status: "caution",
        reason: "close to the safe maximum of 95 %",
        tab: "payload",
        raisedAt: "2026-11-24T10:00:00Z",
    },
    {
        id: "critical-1",
        label: "Battery 2 temperature",
        value: 74,
        unit: "°C",
        status: "critical",
        reason: "above the safe maximum of 70 °C",
        tab: "thermal",
        raisedAt: "2026-11-24T11:30:00Z",
    },
    {
        id: "ack-1",
        label: "Signal strength",
        value: 2.5,
        unit: "dB",
        status: "serious",
        reason: "below the safe minimum of 3 dB",
        tab: "communications",
        raisedAt: "2026-11-24T09:00:00Z",
        acknowledgedAt: "2026-11-24T09:15:00Z",
    },
    {
        id: "resolved-recent",
        label: "Solar array voltage",
        value: 14.5,
        unit: "V",
        status: "caution",
        reason: "close to the safe minimum of 12 V",
        tab: "power",
        raisedAt: "2026-11-24T06:00:00Z",
        resolvedAt: "2026-11-24T08:00:00Z",
    },
    {
        id: "resolved-old",
        label: "Old anomaly",
        value: 10,
        unit: "V",
        status: "critical",
        reason: "below the safe minimum of 12 V",
        tab: "power",
        raisedAt: "2026-11-22T06:00:00Z",
        resolvedAt: "2026-11-22T08:00:00Z",
    },
];

describe("groupAlerts", () => {
    it("sorts active alerts most-critical first and separates acknowledged and 24h resolved alerts", () => {
        const result = groupAlerts(SAMPLE_ALERTS, NOW);

        expect(result.activeCount).toBe(3);
        expect(result.worst).toBe("critical");
        expect(result.open.map((a) => a.id)).toEqual(["critical-1", "caution-1"]);
        expect(result.acknowledged.map((a) => a.id)).toEqual(["ack-1"]);
        expect(result.resolved.map((a) => a.id)).toEqual(["resolved-recent"]);
    });
});
