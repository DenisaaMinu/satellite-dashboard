import { getAttitude, getCommunications, getOverview, getPayload, getPower, getThermal, getOrbit } from "../../api/telemetry";
import { useApi } from "../../api/useApi";
import { useNow } from "../../api/useNow";
import { TabPage } from "../../components/TabPage/TabPage";
import { ValueCard } from "../../components/ValueCard/ValueCard";
import { ValueRow } from "../../components/ValueRow/ValueRow";
import type { TelemetryValue } from "../../types/telemetry";
import {
    contactLabels,
    formatCameraToSun,
    formatShortAge,
    formatSigned,
    formatSunlight,
    formatValue,
    isStale,
    labelOrNoData,
    onOffLabels,
    oscsLabels,
    sailLabels,
} from "../../utils/format";
import { summarizeValues, toProblemStatus, worstStatus } from "../../utils/status";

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

// Turns one telemetry value into a ValueRow.
// Words (like "off") become a pill, numbers get value + unit + range bar.
function TelemetryRow({ item }: TelemetryRowProps) {
    const now = useNow();
    const staleAge = isStale(item.measuredAt, item.receivedAt)
        ? formatShortAge(item.measuredAt, now)
        : undefined;

    // Nothing received yet: show "No data" instead of an empty row (no unit, no range bar)
    if (item.value === null) {
        return <ValueRow label={item.label} displayValue={item.displayValue ?? "No data"} textValue />;
    }

    if (typeof item.value === "string") {
        return <ValueRow label={item.label} pill={item.status} displayValue={item.displayValue} />;
    }

    return (
        <ValueRow
            label={item.label}
            value={item.value}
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

    const magnetometer = [attitude.magnetometerX, attitude.magnetometerY, attitude.magnetometerZ];
    const magnetometerMissing = magnetometer.some((axis) => axis.value === null);
    const contact = comms.groundStationContact;
    const signal = comms.signalStrength;
    const camera = payload.camera;
    const oscs = payload.oscs;
    const sail = overview.deorbitSail;
    const sunlight = orbit.sunlight;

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
                summarizeValues("Solar panel temperatures", thermal.solarPanelTemperatures, 1),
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
                    ...magnetometer[0],
                    label: "Magnetometer X, Y, Z",
                    // No "µT" after "No data"
                    unit: magnetometerMissing ? undefined : magnetometer[0].unit,
                    displayValue: magnetometerMissing
                        ? "No data"
                        : magnetometer.map((axis) => axis.value?.toFixed(1)).join(" / "),
                    status: worstStatus(magnetometer) ?? "normal",
                    textValue: true,
                },
            ],
        },
        {
            title: "Communications",
            values: [
                // pill text "No contact" instead of the status word "Standby"
                { ...contact, displayValue: labelOrNoData(contact.value, contactLabels) },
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
                    displayValue: `${labelOrNoData(camera.value, onOffLabels)} · ${formatValue(payload.photosTaken, 0)}`,
                    textValue: true,
                },
                // pill text "Idle" instead of the status word "Standby"
                { ...oscs, displayValue: labelOrNoData(oscs.value, oscsLabels) },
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
            value: formatCameraToSun(payload.cameraToSun),
            status: payload.cameraToSun.status,
        },
        {
            label: sail.label,
            value: labelOrNoData(sail.value, sailLabels),
            status: sail.status,
        },
        {
            label: "Sunlight",
            value: formatSunlight(sunlight.value, orbit.nextSunlightChange, now),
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
