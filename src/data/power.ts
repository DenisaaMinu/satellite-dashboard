// Mock data for the Power tab. Example data, not real satellite values.
// Values follow the Figma "Power tab · 2 alerts" design.
import type { PowerTelemetry } from "../types/tabs";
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
