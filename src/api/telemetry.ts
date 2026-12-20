// The only place the pages get telemetry from (see CLAUDE.md).
// Now: returns the mock data in src/data/, or the demo simulator's data while it runs (/demos).
// Later: these functions call the backend with fetch(); the pages stay the same.
// They return Promises already, because a real API call takes time.

import type { Alert } from "../types/alerts";
import type { Pass } from "../types/telemetry";
import type {
    AttitudeHistory,
    AttitudeTelemetry,
    CommunicationsTelemetry,
    OrbitTelemetry,
    OverviewTelemetry,
    PassSchedule,
    PayloadTelemetry,
    PowerHistory,
    PowerTelemetry,
    StoragePoint,
    ThermalHistory,
    ThermalTelemetry,
} from "../types/tabs";
import { overviewMock } from "../data/overview";
import { powerHistoryMock, powerMock } from "../data/power";
import { thermalHistoryMock, thermalMock } from "../data/thermal";
import { attitudeHistoryMock, attitudeMock } from "../data/attitude";
import { communicationsMock } from "../data/communications";
import { payloadMock, storageHistoryMock } from "../data/payload";
import { orbitMock } from "../data/orbit";
import { passesMock } from "../data/passHistory";
import { scheduleMock } from "../data/schedule";
import { alertsMock } from "../data/alerts";
import { getReceived, getSimAlerts, getSimStorageLog, getVersion, subscribe } from "../data/simulator";
import { simCommunications, simOrbit, simPayload, simPower, simSchedule, simThermal } from "../data/simulatedTelemetry";

// ---------- New data ----------

/**
 * Call `listener` whenever new data has arrived. Returns a function to stop listening.
 * Now: the demo simulator calls it. Later: polling or a websocket from the backend.
 */
export function onDataChange(listener: () => void): () => void {
    return subscribe(listener);
}

/** A number that goes up every time new data arrives (for useSyncExternalStore) */
export function getDataVersion(): number {
    return getVersion();
}

// ---------- Telemetry per tab ----------
// getReceived() = the simulator's newest data, or undefined when it is off (then: mock data)

export function getOverview(): Promise<OverviewTelemetry> {
    return Promise.resolve(overviewMock);
}

export function getPower(): Promise<PowerTelemetry> {
    const sim = getReceived();
    return Promise.resolve(sim ? simPower(sim) : powerMock);
}

export function getThermal(): Promise<ThermalTelemetry> {
    const sim = getReceived();
    return Promise.resolve(sim ? simThermal(sim) : thermalMock);
}

export function getAttitude(): Promise<AttitudeTelemetry> {
    return Promise.resolve(attitudeMock);
}

export function getCommunications(): Promise<CommunicationsTelemetry> {
    const sim = getReceived();
    return Promise.resolve(sim ? simCommunications(sim) : communicationsMock);
}

export function getPayload(): Promise<PayloadTelemetry> {
    const sim = getReceived();
    return Promise.resolve(sim ? simPayload(sim) : payloadMock);
}

export function getOrbit(): Promise<OrbitTelemetry> {
    const sim = getReceived();
    return Promise.resolve(sim ? simOrbit(sim) : orbitMock);
}

/** Newest pass first */
export function getPasses(): Promise<Pass[]> {
    return Promise.resolve(passesMock);
}

/** Battery 1 and 2 voltage over the last 3 orbits, oldest first */
export function getPowerHistory(): Promise<PowerHistory> {
    return Promise.resolve(powerHistoryMock);
}

/** Each Attitude control value over the last 3 orbits, oldest first */
export function getAttitudeHistory(): Promise<AttitudeHistory> {
    return Promise.resolve(attitudeHistoryMock);
}

/** Each temperature over the last 3 orbits, oldest first */
export function getThermalHistory(): Promise<ThermalHistory> {
    return Promise.resolve(thermalHistoryMock);
}

/** Storage used over the last 3 orbits, oldest first */
export function getStorageHistory(): Promise<StoragePoint[]> {
    // While simulating: the mock history is the past, the simulator adds the new points
    return Promise.resolve(getReceived() ? [...storageHistoryMock, ...getSimStorageLog()] : storageHistoryMock);
}

/** The next pass over the ground station */
export function getPassSchedule(): Promise<PassSchedule> {
    const sim = getReceived();
    return Promise.resolve(sim ? simSchedule(sim) : scheduleMock);
}

// ---------- Alerts ----------

/**
 * Who acknowledged what: alert id -> time.
 * Now: kept in memory, so it is gone after a page reload.
 * Later: the backend stores it, so all operators see the same acknowledgements.
 */
const acknowledged = new Map<string, string>();

/** All active alerts and the ones resolved in the last 24 hours */
export function getAlerts(): Promise<Alert[]> {
    // While simulating: the resolved mock alerts are the past, the simulator makes the current ones
    const alerts = getReceived() ? [...alertsMock.filter((alert) => alert.resolvedAt), ...getSimAlerts()] : alertsMock;
    // New objects every time, so React sees that something changed
    return Promise.resolve(alerts.map((alert) => ({ ...alert, acknowledgedAt: acknowledged.get(alert.id) })));
}

/** "I have seen it." The alert stays until its value is back in range. */
export function acknowledgeAlert(id: string): Promise<void> {
    acknowledged.set(id, new Date().toISOString());
    return Promise.resolve();
}

/** Undo an acknowledge by mistake */
export function undoAcknowledge(id: string): Promise<void> {
    acknowledged.delete(id);
    return Promise.resolve();
}
