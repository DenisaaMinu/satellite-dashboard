// Mock data for the Attitude control tab. Example data, not real satellite values.
// Values follow the Figma "Attitude control tab" design.
// TODO for the Attitude control tab: roll, pitch, yaw (°), ADCS mode, star tracker status (OK / no lock)
import type { AttitudeHistory, AttitudeTelemetry } from "../types/tabs";
import { zigzag } from "./history";
import { lastPass } from "./time";

export const attitudeMock: AttitudeTelemetry = {
    bodyRate: {
        label: "Body rate",
        value: 0.4,
        unit: "°/s",
        status: "normal",
        // Max 1 °/s: guess. No caution zone, so caution = safe.
        // TODO: the real limit may be much lower (the star tracker needs a slow turn) and may depend on the mode. Ask the ADCS team.
        // Bar end 1.5 °/s: our choice, only for the display.
        range: { min: 0, max: 1.5, safe: { min: 0, max: 1 }, caution: { min: 0, max: 1 } },
        ...lastPass,
    },
    pointingError: {
        label: "Pointing error",
        value: 1.2,
        unit: "°",
        status: "normal",
        // Caution above 5 °, critical above 10 °: guess.
        // TODO: the limit may depend on the mode. Ask the ADCS team.
        range: { min: 0, max: 12, safe: { min: 0, max: 10 }, caution: { min: 0, max: 5 } },
        ...lastPass,
    },
    reactionWheelSpeed: {
        label: "Reaction wheel speed",
        value: 2150,
        unit: "rpm",
        status: "normal",
        // Max 6000 rpm: confirmed. No caution zone, so caution = safe.
        // TODO: 6000 rpm may be the wheel's rated speed, not its real maximum. Ask the ADCS team.
        // Bar end 7000 rpm: our choice, only for the display.
        range: { min: 0, max: 7000, safe: { min: 0, max: 6000 }, caution: { min: 0, max: 6000 } },
        ...lastPass,
    },
    // No limits, so no range bar
    magnetometerX: { label: "Magnetometer X", value: 21.4, unit: "µT", status: "normal", ...lastPass },
    magnetometerY: { label: "Magnetometer Y", value: -8.7, unit: "µT", status: "normal", ...lastPass },
    magnetometerZ: { label: "Magnetometer Z", value: 35.2, unit: "µT", status: "normal", ...lastPass },
    // Lowest and highest during the last orbit (Figma table)
    bodyRateLastOrbit: { lowest: 0.2, highest: 0.7 },
    pointingErrorLastOrbit: { lowest: 0.6, highest: 1.9 },
    reactionWheelSpeedLastOrbit: { lowest: 1480, highest: 2890 },
    magnetometerLastOrbit: { lowest: -14.9, highest: 41.0 },
};

// The last orbit (10:29-12:04) matches the table, the newest values match the cards.
export const attitudeHistoryMock: AttitudeHistory = {
    bodyRate: zigzag([
        ["07:00", 0.3], ["07:40", 0.6], ["08:25", 0.25], ["09:10", 0.65], ["09:55", 0.3],
        ["10:40", 0.2], ["11:25", 0.7], ["12:04", 0.4],
    ]),
    pointingError: zigzag([
        ["07:00", 1], ["07:40", 1.6], ["08:25", 0.8], ["09:10", 1.7], ["09:55", 0.8],
        ["10:40", 0.6], ["11:25", 1.9], ["12:04", 1.2],
    ]),
    reactionWheelSpeed: zigzag([
        ["07:00", 1900], ["07:45", 2700], ["08:30", 1600], ["09:15", 2800], ["10:00", 1550],
        ["10:45", 1480], ["11:30", 2890], ["12:04", 2150],
    ]),
    // The Earth's magnetic field changes along the orbit, so each axis goes up and down
    magnetometerX: zigzag([
        ["07:00", 15], ["07:45", 30], ["08:30", 10], ["09:15", 31], ["10:00", 11],
        ["10:45", 9.5], ["11:30", 30.5], ["12:04", 21.4],
    ]),
    magnetometerY: zigzag([
        ["07:00", -5], ["07:45", 4], ["08:30", -13], ["09:15", 3], ["10:00", -12],
        ["10:45", -14.9], ["11:30", 2.5], ["12:04", -8.7],
    ]),
    magnetometerZ: zigzag([
        ["07:00", 30], ["07:45", 40], ["08:30", 22], ["09:15", 39], ["10:00", 21],
        ["10:45", 20], ["11:30", 41], ["12:04", 35.2],
    ]),
};
