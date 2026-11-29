import { getAttitude, getCommunications, getOverview, getPayload, getPower, getThermal, getOrbit } from "../../api/telemetry";
import { useApi } from "../../api/useApi";
import { useNow } from "../../api/useNow";
import { TabPage } from "../../components/TabPage/TabPage";
import { ValueCard } from "../../components/ValueCard/ValueCard";
import { ValueRow } from "../../components/ValueRow/ValueRow";
import type { TelemetryValue } from "../../types/telemetry";
import {
    contactLabels,
    formatShortAge,
    formatSigned,
    formatTimeUntil,
    isStale,
    onOffLabels,
    oscsLabels,
    sailLabels,
    sunlightLabels,
} from "../../utils/format";
import { toProblemStatus, worstStatus } from "../../utils/status";

import styles from "./OverviewPage.module.css";

// One row in a card: a telemetry value, optionally with a text to show instead
type OverviewRow = TelemetryValue<number | string> & { displayValue?: string; textValue?: boolean };

interface OverviewCard {
    title: string;
    values: OverviewRow[];
}

interface TelemetryRowProps {
    item: OverviewRow;
}

// A telemetry value plus the text to show instead of the number
type SummaryValue = TelemetryValue & { displayValue: string };

// Turns several values (like the 6 solar panels) into one row:
// the text shows lowest – highest, the marker shows the hottest.
function summarizePanels(label: string, panels: TelemetryValue[]): SummaryValue {
    // 1. Only the numbers: [31.5, 8.0, 22.4, ...]
    const temperatures = panels
        .map((panel) => panel.value)
        .filter((temperature) => temperature !== null);

    // 2. Lowest and highest
    const lowest = Math.min(...temperatures);
    const highest = Math.max(...temperatures);

    // 3. The panel object that has the highest temperature
    const hottest = panels.find((panel) => panel.value === highest) ?? panels[0];

    return {
        ...hottest, // copies unit, range, measuredAt, receivedAt, value
        label,
        displayValue: `${lowest.toFixed(1)} – ${highest.toFixed(1)}`,
        status: worstStatus(panels) ?? "normal",
    };
}

// Turns one telemetry value into a ValueRow.
// Words (like "off") become a pill, numbers get value + unit + range bar.
function TelemetryRow({ item }: TelemetryRowProps) {
    const now = useNow();
    const staleAge = isStale(item.measuredAt, item.receivedAt)
        ? formatShortAge(item.measuredAt, now)
        : undefined;

    if (typeof item.value === "string") {
        return <ValueRow label={item.label} pill={item.status} displayValue={item.displayValue} />;
    }

    return (
        <ValueRow
            label={item.label}
            value={item.value ?? undefined}
            unit={item.unit}
            status={toProblemStatus(item.status)}
            range={item.range}
            staleAge={staleAge}
            displayValue={item.displayValue}
            textValue={item.textValue}
        />
    );
}

export function OverviewPage() {
    const overview = useApi(getOverview);
    const power = useApi(getPower);
    const thermal = useApi(getThermal);
    const payload = useApi(getPayload);
    const orbit = useApi(getOrbit);
    const comms = useApi(getCommunications);
    const attitude = useApi(getAttitude);
    const now = useNow(); // live, re-renders every second

    if (!overview || !power || !thermal || !payload || !orbit || !comms || !attitude) return null; // still loading

    const magX = attitude.magnetometerX;
    const magY = attitude.magnetometerY;
    const magZ = attitude.magnetometerZ;
    const contact = comms.groundStationContact;
    const signal = comms.signalStrength;
    const camera = payload.camera;
    const oscs = payload.oscs;
    const sail = overview.deorbitSail;
    const sunlight = orbit.sunlight;
    // "shadow in 23 min" when in sunlight, "sunlight in 23 min" when in shadow
    const nextChange = sunlight.value === "sunlight" ? "shadow" : "sunlight";

    // One entry per card, values in the same order as Figma
    const cards: OverviewCard[] = [
        {
            title: "Power",
            values: [
                power.battery1Voltage,
                power.battery2Voltage,
                power.stateOfCharge,
                power.solarArrayCurrent,
                power.batteryHeater,
            ],
        },
        {
            title: "Thermal",
            values: [
                thermal.battery1Temperature,
                thermal.battery2Temperature,
                thermal.flightComputerTemperature,
                payload.payloadTemperature,
                summarizePanels("Solar panel temperatures", thermal.solarPanelTemperatures),
            ],
        },
        {
            title: "Attitude control",
            values: [
                attitude.bodyRate,
                attitude.pointingError,
                attitude.reactionWheelSpeed,
                // Figma shows the 3 axes in one line: "21.4 / -8.7 / 35.2 µT"
                {
                    ...magX,
                    label: "Magnetometer X, Y, Z",
                    displayValue: `${magX.value} / ${magY.value} / ${magZ.value}`,
                    status: worstStatus([magX, magY, magZ]) ?? "normal",
                    textValue: true,
                },
            ],
        },
        {
            title: "Communications",
            values: [
                // pill text "No contact" instead of the status word "Standby"
                { ...contact, displayValue: contact.value ? contactLabels[contact.value] : undefined },
                // "+6" like Figma: the + shows it is above the ground station minimum
                { ...signal, displayValue: signal.value !== null ? formatSigned(signal.value, 0) : undefined },
                // Figma shows the downlink rate without a range bar
                { ...comms.downlinkRate, range: undefined },
                comms.sBandRadio,
            ],
        },
        {
            title: "Payload",
            values: [
                payload.storageUsed,
                payload.payloadCurrent,
                // Figma shows one text line "Off · 12 photos", not a pill.
                // So the row is built on the photos (a number) with the camera's label and a text.
                {
                    ...payload.photosTaken,
                    label: payload.camera.label,
                    unit: undefined,
                    displayValue: `${camera.value ? onOffLabels[camera.value] : "No data"} · ${payload.photosTaken.value} photos`,
                    textValue: true,
                },
                // pill text "Idle" instead of the status word "Standby"
                { ...oscs, displayValue: oscs.value ? oscsLabels[oscs.value] : undefined },
            ],
        },
        {
            title: "Orbit",
            values: [orbit.altitude, orbit.latitude, orbit.longitude, orbit.orbitalVelocity],
        },
    ];

    const tiles = [
        {
            label: payload.cameraToSun.label,
            // TODO: warning text ("not pointing at the Sun"), angle limit to confirm
            value: `${payload.cameraToSun.value}°`,
            status: payload.cameraToSun.status,
        },
        {
            label: sail.label,
            value: sail.value ? sailLabels[sail.value] : "No data",
            status: sail.status,
        },
        {
            label: "Sunlight",
            value: sunlight.value
                ? `${sunlightLabels[sunlight.value]} · ${nextChange} in ${formatTimeUntil(orbit.nextSunlightChange, now)}`
                : "No data",
            status: sunlight.status,
        },
    ];

    return (
        <TabPage
            title="Overview"
            tiles={tiles}
            footnote="Range bar: light bar = safe range · darker ends = close to the limit · white marker = value now. Grey values are stale: they were last measured a long time ago."
        >
            <div className={styles.cards}>
                {cards.map((card) => (
                    <ValueCard key={card.title} title={card.title} status={worstStatus(card.values)}>
                        {card.values.map((item) => (
                            <TelemetryRow key={item.label} item={item} />
                        ))}
                    </ValueCard>
                ))}
            </div>
        </TabPage>
    );
}
