// Mock data for the Power tab. Example data, not real satellite values.
// Values follow the Figma "2 alerts" story (Overview · 2 alerts and the Power tab).
// TODO for the Power tab: charging or draining, total power use (11.7-17.5 W), cell voltages (3.0-4.0 V)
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
};
