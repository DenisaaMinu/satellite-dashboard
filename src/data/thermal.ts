// Mock data for the Thermal tab. Example data, not real satellite values.
// Values follow the Figma "Thermal tab · 2 alerts" design.
// Payload temperature lives in payload.ts (Petros), the Overview and Thermal tab load it from there.
import type { ThermalHistory, ThermalTelemetry } from "../types/tabs";
import { zigzag } from "./history";
import { lastPass } from "./time";

export const thermalMock: ThermalTelemetry = {
    battery1Temperature: {
        label: "Battery 1 temperature",
        value: 18.2,
        unit: "°C",
        status: "normal",
        // Safe -20 to 70 °C: confirmed. No caution zone, so caution = safe (no caution zone is drawn).
        range: { min: -40, max: 90, safe: { min: -20, max: 70 }, caution: { min: -20, max: 70 } },
        ...lastPass,
    },
    battery2Temperature: {
        label: "Battery 2 temperature",
        value: 74.3,
        unit: "°C",
        status: "critical", // above the safe maximum of 70 °C
        // Same limits as battery 1
        range: { min: -40, max: 90, safe: { min: -20, max: 70 }, caution: { min: -20, max: 70 } },
        ...lastPass,
    },
    flightComputerTemperature: {
        label: "Flight computer temperature",
        value: 24.5,
        unit: "°C",
        status: "normal",
        // Safe -30 to 60 °C: confirmed. No caution zone, so caution = safe.
        // Bar ends (-50 to 80 °C): our choice, only for the display.
        range: { min: -50, max: 80, safe: { min: -30, max: 60 }, caution: { min: -30, max: 60 } },
        ...lastPass,
    },
    // Safe -40 to 125 °C: guess. No caution zone, so caution = safe.
    // Figma shows 8.0 – 31.5 °C, so the coldest is 8.0 and the hottest 31.5; the 4 in between are made up.
    // Bar ends (-60 to 145 °C): our choice, only for the display.
    solarPanelTemperatures: [
        { label: "Solar panel +X", value: 31.5, unit: "°C", status: "normal", range: { min: -60, max: 145, safe: { min: -40, max: 125 }, caution: { min: -40, max: 125 } }, ...lastPass },
        { label: "Solar panel −X", value: 8.0, unit: "°C", status: "normal", range: { min: -60, max: 145, safe: { min: -40, max: 125 }, caution: { min: -40, max: 125 } }, ...lastPass },
        { label: "Solar panel +Y", value: 22.4, unit: "°C", status: "normal", range: { min: -60, max: 145, safe: { min: -40, max: 125 }, caution: { min: -40, max: 125 } }, ...lastPass },
        { label: "Solar panel −Y", value: 14.7, unit: "°C", status: "normal", range: { min: -60, max: 145, safe: { min: -40, max: 125 }, caution: { min: -40, max: 125 } }, ...lastPass },
        { label: "Solar panel +Z", value: 27.1, unit: "°C", status: "normal", range: { min: -60, max: 145, safe: { min: -40, max: 125 }, caution: { min: -40, max: 125 } }, ...lastPass },
        { label: "Solar panel −Z", value: 10.3, unit: "°C", status: "normal", range: { min: -60, max: 145, safe: { min: -40, max: 125 }, caution: { min: -40, max: 125 } }, ...lastPass },
    ],
    reactionWheelTemperature: {
        label: "Reaction wheel temperature",
        value: 21.3,
        unit: "°C",
        status: "normal",
        // Safe -15 to 50 °C: confirmed. No caution zone, so caution = safe.
        // Bar ends (-30 to 65 °C): our choice, only for the display.
        range: { min: -30, max: 65, safe: { min: -15, max: 50 }, caution: { min: -15, max: 50 } },
        ...lastPass,
    },
    // Lowest and highest during the last orbit (Figma table)
    battery1TemperatureLastOrbit: { lowest: 8.1, highest: 26.9 },
    battery2TemperatureLastOrbit: { lowest: 8.4, highest: 74.3 },
    flightComputerTemperatureLastOrbit: { lowest: 19.8, highest: 29.2 },
    payloadTemperatureLastOrbit: { lowest: 2.5, highest: 20.4 },
    solarPanelTemperaturesLastOrbit: { lowest: -12.4, highest: 44.8 },
    reactionWheelTemperatureLastOrbit: { lowest: 17.9, highest: 26.0 },
};

// The last orbit (10:29-12:04) matches the table, the newest values match the cards.
// Battery 2 rises above its safe maximum during the last orbit (the critical alert in Figma).
export const thermalHistoryMock: ThermalHistory = {
    battery1Temperature: zigzag([
        ["07:00", 10], ["07:35", 22], ["08:20", 8.5], ["09:10", 21], ["09:55", 9],
        ["10:40", 8.1], ["11:30", 26.9], ["12:04", 18.2],
    ]),
    battery2Temperature: zigzag([
        ["07:00", 10], ["07:35", 22], ["08:20", 8], ["09:15", 21], ["10:00", 9],
        ["10:30", 8.4], ["11:15", 30], ["11:45", 50], ["12:04", 74.3],
    ]),
    flightComputerTemperature: zigzag([
        ["07:00", 22], ["07:45", 28.5], ["08:30", 20.5], ["09:20", 28.8], ["10:05", 20.2],
        ["10:35", 19.8], ["11:20", 29.2], ["12:04", 24.5],
    ]),
    // Ends at 09:04: the last time it was measured (stale, see payload.ts)
    payloadTemperature: zigzag([
        ["07:00", 5], ["07:40", 20.4], ["08:20", 2.5], ["09:04", 12.1],
    ]),
    solarPanelTemperatures: zigzag([
        ["07:00", 20], ["07:40", 40], ["08:25", 5], ["09:15", 42], ["10:00", 6],
        ["10:35", 10], ["11:20", 44.8], ["12:04", 31.5],
    ]),
    reactionWheelTemperature: zigzag([
        ["07:00", 19], ["07:50", 25], ["08:40", 18.5], ["09:30", 25.5], ["10:15", 18],
        ["10:40", 17.9], ["11:25", 26.0], ["12:04", 21.3],
    ]),
};
