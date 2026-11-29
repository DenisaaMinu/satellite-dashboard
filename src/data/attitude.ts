// Mock data for the Attitude control tab. Example data, not real satellite values.
// Values follow the Figma Overview.
// TODO for the Attitude control tab: roll, pitch, yaw (°), ADCS mode, star tracker status (OK / no lock)
import type { AttitudeTelemetry } from "../types/tabs";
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
};
