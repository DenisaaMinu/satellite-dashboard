// Mock data for the Power tab. Example data, not real satellite values.
// Values follow the Figma "Power tab · 2 alerts" design.
import type { PowerHistory, PowerTelemetry } from "../types/tabs";
import { zigzag } from "./history";
import { lastPass } from "./time";

export const powerMock: PowerTelemetry = {
    battery1Voltage: {
        label: "Battery 1 voltage",
        value: 12.3,
        unit: "V",
        status: "caution", // close to the safe minimum of 12.0 V
        // Safe 12.0-16.0 V and cut-off 10.3 V: confirmed.
        // Caution zone (0.5 V from each limit): guess.
        range: { min: 10, max: 17, safe: { min: 12, max: 16 }, caution: { min: 12.5, max: 15.5 } },
        ...lastPass,
    },
    battery2Voltage: {
        label: "Battery 2 voltage",
        value: 14.5,
        unit: "V",
        status: "normal",
        // Same limits as battery 1
        range: { min: 10, max: 17, safe: { min: 12, max: 16 }, caution: { min: 12.5, max: 15.5 } },
        ...lastPass,
    },
    stateOfCharge: {
        label: "State of charge",
        value: 61,
        unit: "%",
        status: "normal",
        // Critical below 25 %, caution below 40 %: guess. No upper limit, so the top is 100 %.
        range: { min: 0, max: 100, safe: { min: 25, max: 100 }, caution: { min: 40, max: 100 } },
        ...lastPass,
    },
    solarArrayCurrent: {
        label: "Solar array current",
        value: 1.8,
        unit: "A",
        status: "normal",
        // Max 3 A per input: confirmed. No caution zone, so caution = safe (no caution zone is drawn).
        // Bar end 3.5 A: our choice, only for the display.
        range: { min: 0, max: 3.5, safe: { min: 0, max: 3 }, caution: { min: 0, max: 3 } },
        ...lastPass,
    },
    batteryHeater: {
        label: "Battery heater",
        value: "off",
        status: "off",
        ...lastPass,
    },
    chargingState: {
        label: "Battery",
        value: "charging",
        status: "normal",
        ...lastPass,
    },
    totalPowerUse: {
        label: "Total power use",
        value: 14.2,
        unit: "W",
        status: "normal",
        // Normally 11.7-17.5 W: confirmed, but that is the typical use, not a limit. So no range bar.
        ...lastPass,
    },
    // Safe 3.0-4.0 V per cell: confirmed. No caution zone, so caution = safe.
    // Figma shows 3.62 – 3.68 V, so the lowest is 3.62 and the highest 3.68; the 6 in between are made up.
    // Bar ends (2.5 to 4.5 V): our choice, only for the display.
    cellVoltages: [
        { label: "Cell 1", value: 3.65, unit: "V", status: "normal", range: { min: 2.5, max: 4.5, safe: { min: 3, max: 4 }, caution: { min: 3, max: 4 } }, ...lastPass },
        { label: "Cell 2", value: 3.62, unit: "V", status: "normal", range: { min: 2.5, max: 4.5, safe: { min: 3, max: 4 }, caution: { min: 3, max: 4 } }, ...lastPass },
        { label: "Cell 3", value: 3.66, unit: "V", status: "normal", range: { min: 2.5, max: 4.5, safe: { min: 3, max: 4 }, caution: { min: 3, max: 4 } }, ...lastPass },
        { label: "Cell 4", value: 3.64, unit: "V", status: "normal", range: { min: 2.5, max: 4.5, safe: { min: 3, max: 4 }, caution: { min: 3, max: 4 } }, ...lastPass },
        { label: "Cell 5", value: 3.68, unit: "V", status: "normal", range: { min: 2.5, max: 4.5, safe: { min: 3, max: 4 }, caution: { min: 3, max: 4 } }, ...lastPass },
        { label: "Cell 6", value: 3.63, unit: "V", status: "normal", range: { min: 2.5, max: 4.5, safe: { min: 3, max: 4 }, caution: { min: 3, max: 4 } }, ...lastPass },
        { label: "Cell 7", value: 3.67, unit: "V", status: "normal", range: { min: 2.5, max: 4.5, safe: { min: 3, max: 4 }, caution: { min: 3, max: 4 } }, ...lastPass },
        { label: "Cell 8", value: 3.65, unit: "V", status: "normal", range: { min: 2.5, max: 4.5, safe: { min: 3, max: 4 }, caution: { min: 3, max: 4 } }, ...lastPass },
    ],
    // Lowest and highest during the last orbit (Figma table)
    battery1VoltageLastOrbit: { lowest: 12.3, highest: 15.9 },
    battery2VoltageLastOrbit: { lowest: 13.1, highest: 15.8 },
    stateOfChargeLastOrbit: { lowest: 61, highest: 92 },
    solarArrayCurrentLastOrbit: { lowest: 0, highest: 2.6 },
    totalPowerUseLastOrbit: { lowest: 11.9, highest: 17.1 },
    cellVoltagesLastOrbit: { lowest: 3.3, highest: 3.98 },
};

// The last orbit (10:29-12:04) matches the table, the newest values match the cards.
// Battery 1 drops to 12.3 V at the end: close to the safe minimum (the warning in Figma).
export const powerHistoryMock: PowerHistory = {
    battery1Voltage: zigzag([
        ["07:00", 13.7], ["08:00", 15.6], ["08:35", 13.6], ["09:35", 15.6],
        ["10:10", 13.6], ["11:10", 15.9], ["12:04", 12.3],
    ]),
    battery2Voltage: zigzag([
        ["07:00", 13.9], ["07:50", 15.5], ["08:30", 13.5], ["09:25", 15.5],
        ["10:05", 13.5], ["11:00", 15.8], ["11:45", 13.1], ["12:04", 14.5],
    ]),
    stateOfCharge: zigzag([
        ["07:00", 75], ["08:00", 92], ["08:35", 70], ["09:35", 92],
        ["10:10", 70], ["11:10", 92], ["12:04", 61],
    ]),
    // 0 A in the shadow of the Earth, up to 2.6 A in sunlight
    solarArrayCurrent: zigzag([
        ["07:00", 2.4], ["07:55", 2.5], ["08:00", 0], ["08:30", 0], ["08:35", 2.4],
        ["09:25", 2.5], ["09:30", 0], ["10:00", 0], ["10:05", 2.3], ["10:25", 2.4],
        ["10:30", 0], ["11:00", 0], ["11:05", 2.6], ["11:40", 2.2], ["12:04", 1.8],
    ]),
    totalPowerUse: zigzag([
        ["07:00", 13], ["07:40", 16.5], ["08:20", 12.2], ["09:10", 16.8], ["10:00", 12],
        ["10:40", 11.9], ["11:20", 17.1], ["12:04", 14.2],
    ]),
    cellVoltages: zigzag([
        ["07:00", 3.6], ["08:00", 3.95], ["08:35", 3.45], ["09:35", 3.96], ["10:10", 3.4],
        ["10:40", 3.3], ["11:10", 3.98], ["12:04", 3.62],
    ]),
};
